import pandas as pd
import random

# ---------------------------
# ATTACK TYPES
# ---------------------------
attack_types = [
    "SQL Injection",
    "XSS",
    "Brute Force",
    "Directory Traversal",
    "Command Injection",
    "CSRF",
    "DoS"
]

data = []

# ---------------------------
# GENERATE DATA (5000 rows)
# ---------------------------
for _ in range(5000):

    is_attack = 1 if random.random() > 0.3 else 0  # 70% attack, 30% normal

    if is_attack == 0:
        attack = "Normal"
        features = {
            "request_length": random.randint(100, 800),
            "num_special_chars": random.randint(0, 5),
            "num_params": random.randint(1, 3),
            "failed_logins": random.randint(0, 2),
            "is_attack": 0,
            "attack_type": attack
        }

    else:
        attack = random.choice(attack_types)

        # Attack-specific patterns (this is the upgrade 🔥)
        if attack == "SQL Injection":
            features = {
                "request_length": random.randint(200, 2000),
                "num_special_chars": random.randint(10, 40),
                "num_params": random.randint(2, 6),
                "failed_logins": random.randint(0, 3),
            }

        elif attack == "XSS":
            features = {
                "request_length": random.randint(300, 2500),
                "num_special_chars": random.randint(15, 45),
                "num_params": random.randint(2, 8),
                "failed_logins": random.randint(0, 2),
            }

        elif attack == "Brute Force":
            features = {
                "request_length": random.randint(100, 500),
                "num_special_chars": random.randint(0, 5),
                "num_params": random.randint(1, 2),
                "failed_logins": random.randint(10, 25),
            }

        elif attack == "Directory Traversal":
            features = {
                "request_length": random.randint(150, 1500),
                "num_special_chars": random.randint(5, 20),
                "num_params": random.randint(1, 4),
                "failed_logins": random.randint(0, 2),
            }

        elif attack == "Command Injection":
            features = {
                "request_length": random.randint(250, 1800),
                "num_special_chars": random.randint(10, 35),
                "num_params": random.randint(2, 5),
                "failed_logins": random.randint(0, 3),
            }

        elif attack == "CSRF":
            features = {
                "request_length": random.randint(100, 1000),
                "num_special_chars": random.randint(2, 10),
                "num_params": random.randint(3, 8),
                "failed_logins": random.randint(0, 1),
            }

        elif attack == "DoS":
            features = {
                "request_length": random.randint(1000, 5000),
                "num_special_chars": random.randint(0, 10),
                "num_params": random.randint(1, 3),
                "failed_logins": random.randint(0, 1),
            }

        # Common fields
        features["is_attack"] = 1
        features["attack_type"] = attack

    data.append(features)

# ---------------------------
# CREATE DATAFRAME
# ---------------------------
df = pd.DataFrame(data)

# Shuffle dataset (important 🔥)
df = df.sample(frac=1).reset_index(drop=True)

# ---------------------------
# SAVE DATASET
# ---------------------------
df.to_csv("attack_dataset.csv", index=False)

print("✅ 5000 rows dataset generated successfully!")
print(df["attack_type"].value_counts())