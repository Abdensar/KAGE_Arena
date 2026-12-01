class Recorder {
  constructor() {
    this.recorder = null;
    this.stream = null;
    this.chunks = [];
    this.recording = false;
  }

  start() {
    if (this.recording) return;

    const canvas = document.querySelector("canvas");
    if (!canvas) return;

    this.stream = canvas.captureStream(60);
    this.chunks = [];

    const types = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
    const mimeType = types.find(type => MediaRecorder.isTypeSupported(type));
    this.recorder = new MediaRecorder(this.stream, mimeType ? { mimeType } : undefined);

    this.recorder.ondataavailable = event => {
      if (event.data.size > 0) this.chunks.push(event.data);
    };
    this.recorder.onstop = () => this.download();

    this.recorder.start();
    this.recording = true;
  }

  stop() {
    if (!this.recording) return;

    this.recording = false;
    this.recorder.stop();
    this.stream.getTracks().forEach(track => track.stop());
  }

  download() {
    const blob = new Blob(this.chunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "kage-arena-" + Date.now() + ".webm";
    link.click();
    URL.revokeObjectURL(url);
  }
}
