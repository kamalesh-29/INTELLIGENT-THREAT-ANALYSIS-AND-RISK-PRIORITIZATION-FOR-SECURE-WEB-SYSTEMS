#!/usr/bin/env python3
"""
Safe migration script to normalize IP addresses in the database.

Usage:
  python migrate_normalize_ips.py --backup

Options:
  --backup   Create a timestamped backup of the database before modifying.
  --dry-run  Show planned changes without writing to the DB.

This script normalizes IPv6-mapped IPv4 addresses (e.g. ::ffff:127.0.0.1 -> 127.0.0.1)
and maps ::1 to 127.0.0.1. When blocked_ips rows would collide after normalization,
it merges block_count and time ranges conservatively.
"""
import sqlite3
import argparse
import shutil
import os
from datetime import datetime
import ipaddress

DB = "attack_logs.db"


def normalize_ip(ip):
    if not ip:
        return ip
    # If value contains comma-separated list, take first
    if "," in ip:
        ip = ip.split(",")[0].strip()
    try:
        addr = ipaddress.ip_address(ip)
        if addr.version == 6:
            if getattr(addr, 'ipv4_mapped', None):
                return str(addr.ipv4_mapped)
            if str(addr) == '::1':
                return '127.0.0.1'
            return str(addr)
        return str(addr)
    except Exception:
        # best-effort parse of common prefix
        if ip.startswith("::ffff:"):
            return ip.split("::ffff:")[-1]
        return ip


def backup_db():
    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    dst = f"{DB}.bak.{timestamp}"
    shutil.copy2(DB, dst)
    print(f"Backup created: {dst}")


def migrate(dry_run=False):
    if not os.path.exists(DB):
        print(f"Database not found: {DB}")
        return

    conn = sqlite3.connect(DB)
    cursor = conn.cursor()

    # Normalize blocked_ips
    cursor.execute("SELECT ip, reason, first_seen, last_seen, blocked_until, block_count FROM blocked_ips")
    rows = cursor.fetchall()
    changes = []
    for ip, reason, first_seen, last_seen, blocked_until, block_count in rows:
        norm = normalize_ip(ip)
        if norm != ip:
            changes.append((ip, norm, reason, first_seen, last_seen, blocked_until, block_count))

    if not changes:
        print("No blocked_ips rows require normalization.")
    else:
        print(f"Will normalize {len(changes)} blocked_ips rows")
        for old_ip, new_ip, reason, first_seen, last_seen, blocked_until, block_count in changes:
            print(f" - {old_ip} -> {new_ip}")
            if dry_run:
                continue
            # If new_ip exists, merge
            cursor.execute("SELECT ip, reason, first_seen, last_seen, blocked_until, block_count FROM blocked_ips WHERE ip=?", (new_ip,))
            existing = cursor.fetchone()
            if existing:
                # merge conservative
                ex_ip, ex_reason, ex_first, ex_last, ex_until, ex_count = existing
                merged_first = min(x for x in [ex_first, first_seen] if x is not None)
                merged_last = max(x for x in [ex_last, last_seen] if x is not None)
                # choose latest blocked_until if present
                try:
                    merged_until = max(x for x in [ex_until or 0, blocked_until or 0]) or None
                except Exception:
                    merged_until = ex_until or blocked_until
                merged_count = (ex_count or 0) + (block_count or 0)
                cursor.execute("UPDATE blocked_ips SET first_seen=?, last_seen=?, blocked_until=?, block_count=? WHERE ip=?",
                               (merged_first, merged_last, merged_until, merged_count, new_ip))
                cursor.execute("DELETE FROM blocked_ips WHERE ip=?", (old_ip,))
            else:
                cursor.execute("UPDATE blocked_ips SET ip=? WHERE ip=?", (new_ip, old_ip))

    # Normalize logs
    cursor.execute("SELECT id, ip FROM logs")
    rows = cursor.fetchall()
    log_changes = []
    for rid, ip in rows:
        norm = normalize_ip(ip)
        if norm != ip:
            log_changes.append((rid, ip, norm))

    if not log_changes:
        print("No logs rows require normalization.")
    else:
        print(f"Will normalize {len(log_changes)} logs rows")
        for rid, old_ip, new_ip in log_changes:
            print(f" - log {rid}: {old_ip} -> {new_ip}")
            if dry_run:
                continue
            cursor.execute("UPDATE logs SET ip=? WHERE id=?", (new_ip, rid))

    if not dry_run:
        conn.commit()
        print("Migration applied.")
    else:
        print("Dry run complete. No changes applied.")

    conn.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--backup', action='store_true')
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()

    if args.backup:
        backup_db()

    migrate(dry_run=args.dry_run)
