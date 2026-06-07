import * as ort from 'onnxruntime-web';

// Load wasm files from CDN to avoid Vite static asset configuration issues
ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/';

let session: ort.InferenceSession | null = null;
let initializationPromise: Promise<void> | null = null;

export interface TrainingHistoryMetrics {
  epoch: number;
  loss: number;
  accuracy: number;
}

export async function retrainMLModel(): Promise<TrainingHistoryMetrics[]> {
  return [];
}

export async function initializeMLModel(): Promise<TrainingHistoryMetrics[]> {
  if (initializationPromise) {
    await initializationPromise;
    return [];
  }

  initializationPromise = (async () => {
    console.log('Loading XGBoost ONNX Model...');
    session = await ort.InferenceSession.create('/model.onnx');
    console.log('ONNX Model Loaded.');
  })();

  await initializationPromise;
  return [];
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
  try {
    if (!session) {
      await initializeMLModel();
    }

    const inputData = Float32Array.from([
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
    ]);

    const tensor = new ort.Tensor('float32', inputData, [1, 10]);
    const feeds = { 'float_input': tensor };

    const results = await session!.run(feeds);
    
    const outputNames = session!.outputNames;
    const probOutputName = outputNames.length > 1 ? outputNames[1] : outputNames[0];
    
    const probTensor = results[probOutputName];
    
    let pSafe = 1.0;
    let pAtRisk = 0.0;
    let pHighRisk = 0.0;
    
    if (probTensor && probTensor.data) {
        pSafe = probTensor.data[0] as number;
        pAtRisk = probTensor.data[1] as number;
        pHighRisk = probTensor.data[2] as number;
    } else {
        const labelData = results[outputNames[0]]?.data;
        if (labelData) {
            const label = labelData[0];
            pSafe = label === 0 ? 1.0 : 0.0;
            pAtRisk = label === 1 ? 1.0 : 0.0;
            pHighRisk = label === 2 ? 1.0 : 0.0;
        }
    }
    
    let riskLevel = 'safe';
    let targetClass = 0;
    let maxP = Math.max(pSafe, pAtRisk, pHighRisk);

    if (maxP === pHighRisk) {
      targetClass = 2;
      riskLevel = 'high-risk';
    } else if (maxP === pAtRisk) {
      targetClass = 1;
      riskLevel = 'at-risk';
    }

    return {
      riskScore: Math.round(maxP * 100),
      riskLevel,
      classProbabilities: {
        safe: Math.round(pSafe * 100),
        atRisk: Math.round(pAtRisk * 100),
        highRisk: Math.round(pHighRisk * 100),
      },
      isModelReady: true
    };
  } catch (error) {
    console.error("Prediction error:", error);
    // Return a safe fallback so the UI doesn't hang forever
    return {
      riskScore: 0,
      riskLevel: 'safe',
      isModelReady: false
    };
  }
}
