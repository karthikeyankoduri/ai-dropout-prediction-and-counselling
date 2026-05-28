import * as tf from '@tensorflow/tfjs';

let model: tf.Sequential | null = null;
let trainingHistory: TrainingHistoryMetrics[] = [];
let initializationPromise: Promise<TrainingHistoryMetrics[]> | null = null;

export interface TrainingHistoryMetrics {
  epoch: number;
  loss: number;
  accuracy: number;
}

export function retrainMLModel(): Promise<TrainingHistoryMetrics[]> {
  initializationPromise = null;
  model = null;
  return initializeMLModel();
}

export async function initializeMLModel(): Promise<TrainingHistoryMetrics[]> {
  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {
    console.log('Initializing traditional ML Model (TF.js)...');
    
    // Define a Deep Neural Network (Multi-Layer Perceptron) using TensorFlow.js
    const newModel = tf.sequential();
    
    // Input layer: 10 features
    newModel.add(tf.layers.dense({ units: 64, activation: 'relu', inputShape: [10] }));
    
    // Hidden layers
    newModel.add(tf.layers.dense({ units: 32, activation: 'relu' }));
    newModel.add(tf.layers.dropout({ rate: 0.2 }));
    newModel.add(tf.layers.dense({ units: 16, activation: 'relu' }));
    
    // Output layer: Binary classification (2 classes: Safe, High Risk)
    // We use sigmoid to get a probability.
    newModel.add(tf.layers.dense({ units: 1, activation: 'sigmoid' }));

    // Compile the model with binaryCrossentropy for binary classification
    newModel.compile({
      optimizer: tf.train.adam(0.005),
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });

    // Generate synthetic training data representing historical student outcomes
    const numSamples = 3000; // Large dataset for production-grade training
    const trainingData = [];
    const trainingLabels = [];

    for (let i = 0; i < numSamples; i++) {
      const rand = Math.random();
      let riskClass = 0; // 0: Safe
      if (rand > 0.5) riskClass = 1; // 1: High Risk
      
      // Generate features based on risk classification to simulate historical patterns
      let attendance = 0, marks = 0, backlogs = 0;
      let emotion = 0, stress = 0, motivation = 0, mentalHealth = 0;
      let familyStatus = 0, financeStatus = 0, scholarship = 0;

      if (riskClass === 0) { // Safe
        attendance = 75 + Math.random() * 25; // 75-100
        marks = 65 + Math.random() * 35; // 65-100
        backlogs = Math.random() > 0.9 ? 1 : 0; // Rare backlogs
        emotion = 5 + Math.random() * 5; // 5-10 Higher is better
        stress = Math.random() * 5; // 0-5 Lower is better
        motivation = 6 + Math.random() * 4; // 6-10
        mentalHealth = Math.random() > 0.9 ? 1 : 0; // 10% issue
        familyStatus = Math.random() > 0.85 ? 1 : 0; // 15% issue
        financeStatus = Math.random() > 0.8 ? 1 : 0; // 20% issue
        scholarship = Math.random() > 0.4 ? 1 : 0; // 60% yes
      } else { // High Risk
        attendance = 20 + Math.random() * 60; // 20-80
        marks = 20 + Math.random() * 50; // 20-70
        backlogs = 1 + Math.floor(Math.random() * 5); // 1-5
        emotion = 1 + Math.random() * 5; // 1-6
        stress = 5 + Math.random() * 5; // 5-10
        motivation = 1 + Math.random() * 5; // 1-6
        mentalHealth = Math.random() > 0.4 ? 1 : 0; // 60% issue
        familyStatus = Math.random() > 0.3 ? 1 : 0; // 70% issue
        financeStatus = Math.random() > 0.3 ? 1 : 0; // 70% issue
        scholarship = Math.random() > 0.8 ? 1 : 0; // 20% yes
      }

      // Normalize features for the neural network
      trainingData.push([
        attendance / 100,
        marks / 100,
        backlogs / 10,
        emotion / 10,
        stress / 10,
        motivation / 10,
        mentalHealth,
        familyStatus,
        financeStatus,
        scholarship
      ]);
      
      // Encode target labels for binary classification
      const label = [riskClass];
      trainingLabels.push(label);
    }

    const xs = tf.tensor2d(trainingData);
    const ys = tf.tensor2d(trainingLabels);
    
    // Reset history
    trainingHistory = [];

    // Train the model
    await newModel.fit(xs, ys, {
      epochs: 150,
      validationSplit: 0.1,
      shuffle: true,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          if (logs) {
            trainingHistory.push({
              epoch: epoch + 1,
              loss: logs.loss,
              accuracy: logs.acc || logs.accuracy || 0,
            });
          }
        }
      }
    });

    xs.dispose();
    ys.dispose();
    
    model = newModel;
    console.log('ML Model Training Complete. Ready for Inference.');
    
    // Return a copy to avoid React state freeze errors
    return trainingHistory.map(h => ({ ...h }));
  })();

  return initializationPromise;
}

export interface StudentFeatures {
  attendancePercentage: number;
  internalMarks: number;
  backlogs: number;
  emotionalStatus: number;
  stressLevel: number;
  motivationLevel: number;
  mentalHealthHistory: number;
  familyStatus: number;
  financialStatus: number;
  scholarshipStatus: number;
}

export async function predictRisk(features: StudentFeatures) {
  if (!model) {
    await initializeMLModel();
  }

  // Normalize inputs for inference exactly as in training
  const inputTensor = tf.tensor2d([[
    features.attendancePercentage / 100,
    features.internalMarks / 100,
    features.backlogs / 10,
    features.emotionalStatus / 10,
    features.stressLevel / 10,
    features.motivationLevel / 10,
    features.mentalHealthHistory,
    features.familyStatus,
    features.financialStatus,
    features.scholarshipStatus
  ]]);

  // Run the ML model
  const predictionTensor = model!.predict(inputTensor) as tf.Tensor;
  const predictionArray = await predictionTensor.data();
  inputTensor.dispose();
  predictionTensor.dispose();

  // The output is a probability of High Risk (class 1)
  const pHighRisk = predictionArray[0];
  const pSafe = 1 - pHighRisk;
  
  let riskLevel = 'safe';
  let targetClass = 0;
  let maxP = pSafe;

  if (pHighRisk > 0.5) {
    maxP = pHighRisk;
    targetClass = 1;
    riskLevel = 'high-risk';
  }

  return {
    riskScore: Math.round(maxP * 100),
    riskLevel,
    classProbabilities: {
      safe: Math.round(pSafe * 100),
      highRisk: Math.round(pHighRisk * 100),
    },
    isModelReady: true
  };
}
