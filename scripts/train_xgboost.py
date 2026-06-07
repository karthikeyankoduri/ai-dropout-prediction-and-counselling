import numpy as np
import pandas as pd
import xgboost as xgb
from onnxmltools.convert import convert_xgboost
from onnxmltools.convert.common.data_types import FloatTensorType
import os

# Generate synthetic data for 3 classes (0: Safe, 1: At Risk, 2: High Risk)
num_samples = 3000
data = []
labels = []

np.random.seed(42)

for i in range(num_samples):
    rand = np.random.rand()
    if rand < 0.33:
        risk_class = 0 # Safe
    elif rand < 0.66:
        risk_class = 1 # At Risk
    else:
        risk_class = 2 # High Risk
    
    if risk_class == 0:
        attendance = 75 + np.random.rand() * 25
        marks = 65 + np.random.rand() * 35
        backlogs = 1 if np.random.rand() > 0.9 else 0
        emotion = 5 + np.random.rand() * 5
        stress = np.random.rand() * 5
        motivation = 6 + np.random.rand() * 4
        mental_health = 1 if np.random.rand() > 0.9 else 0
        family_status = 1 if np.random.rand() > 0.85 else 0
        finance_status = 1 if np.random.rand() > 0.8 else 0
        scholarship = 1 if np.random.rand() > 0.4 else 0
    elif risk_class == 1:
        attendance = 50 + np.random.rand() * 30
        marks = 45 + np.random.rand() * 25
        backlogs = 1 if np.random.rand() > 0.5 else 0
        emotion = 3 + np.random.rand() * 4
        stress = 3 + np.random.rand() * 4
        motivation = 4 + np.random.rand() * 4
        mental_health = 1 if np.random.rand() > 0.6 else 0
        family_status = 1 if np.random.rand() > 0.6 else 0
        finance_status = 1 if np.random.rand() > 0.6 else 0
        scholarship = 1 if np.random.rand() > 0.7 else 0
    else:
        attendance = 20 + np.random.rand() * 40
        marks = 20 + np.random.rand() * 30
        backlogs = 1 + int(np.random.rand() * 5)
        emotion = 1 + np.random.rand() * 3
        stress = 7 + np.random.rand() * 3
        motivation = 1 + np.random.rand() * 3
        mental_health = 1 if np.random.rand() > 0.3 else 0
        family_status = 1 if np.random.rand() > 0.3 else 0
        finance_status = 1 if np.random.rand() > 0.3 else 0
        scholarship = 1 if np.random.rand() > 0.8 else 0
        
    data.append([
        attendance / 100.0,
        marks / 100.0,
        backlogs / 10.0,
        emotion / 10.0,
        stress / 10.0,
        motivation / 10.0,
        mental_health,
        family_status,
        finance_status,
        scholarship
    ])
    labels.append(risk_class)

X = np.array(data, dtype=np.float32)
y = np.array(labels, dtype=np.int32)

print("Training XGBoost Multi-Class model...")
# Multi-class classification
model = xgb.XGBClassifier(
    n_estimators=100, 
    max_depth=4, 
    learning_rate=0.1, 
    use_label_encoder=False,
    objective='multi:softprob',
    num_class=3,
    eval_metric='mlogloss'
)
model.fit(X, y)

print("Training complete. Converting to ONNX...")
initial_type = [('float_input', FloatTensorType([None, 10]))]

# Convert the model
onnx_model = convert_xgboost(model, initial_types=initial_type, target_opset=12)

output_dir = os.path.join(os.path.dirname(__file__), '..', 'public')
os.makedirs(output_dir, exist_ok=True)
output_path = os.path.join(output_dir, 'model.onnx')

with open(output_path, "wb") as f:
    f.write(onnx_model.SerializeToString())

print(f"Model saved to {output_path}")
