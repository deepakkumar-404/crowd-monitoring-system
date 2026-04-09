import csv
import random

rows = []

for _ in range(300):
    capacity = random.randint(5, 50)
    people = random.randint(0, 70)

    # very low noise
    if people < capacity:
        status = "SAFE" if random.random() < 0.97 else "DANGER"

    elif people == capacity:
        status = "FULL" if random.random() < 0.98 else "SAFE"

    else:
        status = "DANGER" if random.random() < 0.97 else "FULL"

    rows.append([people, capacity, status])

with open("data.csv", "w", newline="") as file:
    writer = csv.writer(file)
    writer.writerow(["people", "capacity", "status"])
    writer.writerows(rows)

print("✅ Dataset created successfully!")