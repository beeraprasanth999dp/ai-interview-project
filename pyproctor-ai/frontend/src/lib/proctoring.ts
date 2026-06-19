import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';

export type ProctorEvent = 'NO_FACE' | 'MULTIPLE_FACES' | 'RESTRICTED_OBJECT';

export class ProctoringService {
  private model: cocoSsd.ObjectDetection | null = null;
  private intervalId: NodeJS.Timeout | null = null;
  private onEventFlagged: (event: ProctorEvent, snapshot?: string) => void;
  private startTime: number;

  constructor(onEventFlagged: (event: ProctorEvent, snapshot?: string) => void) {
    this.onEventFlagged = onEventFlagged;
    this.startTime = Date.now();
  }

  async initialize() {
    this.model = await cocoSsd.load();
    console.log('Proctoring models loaded');
  }

  startProctoring(videoElement: HTMLVideoElement) {
    if (!this.model) throw new Error('Model not initialized');

    this.intervalId = setInterval(async () => {
      if (videoElement.readyState === 4) {
        const predictions = await this.model!.detect(videoElement);
        
        let personCount = 0;
        let restrictedObjectDetected = false;
        
        predictions.forEach(p => {
          if (p.class === 'person') personCount++;
          // COCO-SSD classes: 'cell phone', 'laptop', 'book'
          if (['cell phone', 'laptop', 'book'].includes(p.class)) {
            restrictedObjectDetected = true;
          }
        });

        if (personCount === 0) {
          this.triggerEvent('NO_FACE', videoElement);
        } else if (personCount > 1) {
          this.triggerEvent('MULTIPLE_FACES', videoElement);
        }

        if (restrictedObjectDetected) {
          this.triggerEvent('RESTRICTED_OBJECT', videoElement);
        }
      }
    }, 3000); // Check every 3 seconds
  }

  private triggerEvent(type: ProctorEvent, video: HTMLVideoElement) {
    // Capture snapshot
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const snapshot = canvas.toDataURL('image/jpeg', 0.5);

    this.onEventFlagged(type, snapshot);
  }

  stopProctoring() {
    if (this.intervalId) clearInterval(this.intervalId);
  }
}
