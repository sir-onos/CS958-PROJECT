import type { PracticeConnection } from '@/api/generated';
import type { Connect } from './adapter';

/** Shows your own camera and a drawn picture. Nothing is sent to anyone. */
export const connectPractice: Connect<PracticeConnection> = async (_connection, { mine, theirs }, events) => {
  const own = await navigator.mediaDevices.getUserMedia({ audio: true, video: true }).catch(() => null);
  if (own) mine.srcObject = own;
  else events.onDeviceProblem();

  const canvas = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 });
  const pen = canvas.getContext('2d')!;
  const draw = () => {
    pen.fillStyle = '#0f4c5c';
    pen.fillRect(0, 0, 1280, 720);
    pen.fillStyle = '#ffffff';
    pen.font = '56px sans-serif';
    pen.textAlign = 'center';
    pen.fillText('Practice picture', 640, 370);
  };
  draw();
  theirs.srcObject = canvas.captureStream();
  // A canvas sends a picture only when it is drawn on.
  const timer = setInterval(draw, 1000);
  events.onState('connected');
  events.onOther(true);

  const turn = (kind: string, on: boolean) => own?.getTracks().filter((t) => t.kind === kind).forEach((t) => { t.enabled = on; });
  return {
    setMicrophone: async (on) => turn('audio', on),
    setCamera: async (on) => turn('video', on),
    leave: async () => {
      clearInterval(timer);
      own?.getTracks().forEach((t) => t.stop());
    },
  };
};
