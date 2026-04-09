import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import joblib
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

df = pd.read_csv("data.csv")

# add new feature
df["density"] = df["people"] / df["capacity"]

# features and label
X = df[["people", "capacity", "density"]]
y = df["status"]

# split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# train model
model = RandomForestClassifier(n_estimators=200, random_state=42)
model.fit(X_train, y_train)

# test model
y_pred = model.predict(X_test)

# print accuracy
print("Accuracy:", accuracy_score(y_test, y_pred))

# save model
joblib.dump(model, "model.pkl")

print("Model trained from CSV!")