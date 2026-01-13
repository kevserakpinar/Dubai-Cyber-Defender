// Define the SerialPort interface locally as it is not part of the standard DOM types
interface SerialPort {
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  writable: WritableStream<any>;
}

// Function to send data to Arduino via Web Serial API
export class ArduinoService {
  private port: SerialPort | null = null;
  private writer: WritableStreamDefaultWriter<string> | null = null;
  private isConnected: boolean = false;

  async connect(): Promise<boolean> {
    if (!('serial' in navigator)) {
      alert('Web Serial API not supported in this browser. Please use Chrome or Edge.');
      return false;
    }

    try {
      this.port = await (navigator as any).serial.requestPort();
      await this.port!.open({ baudRate: 9600 });
      
      const textEncoder = new TextEncoderStream();
      const writableStreamClosed = textEncoder.readable.pipeTo(this.port!.writable);
      this.writer = textEncoder.writable.getWriter();
      
      this.isConnected = true;
      return true;
    } catch (error) {
      console.error('Failed to connect to Arduino:', error);
      return false;
    }
  }

  async sendSignal(signal: '0' | '1'): Promise<void> {
    if (!this.isConnected || !this.writer) {
      // Fail silently if not connected, as the game should still work without hardware
      console.warn('Arduino not connected, skipping signal:', signal);
      return;
    }

    try {
      await this.writer.write(signal);
      console.log('Sent to Arduino:', signal);
    } catch (error) {
      console.error('Error sending signal to Arduino:', error);
    }
  }

  disconnect() {
    if (this.writer) {
      this.writer.releaseLock();
    }
    if (this.port) {
      this.port.close();
    }
    this.isConnected = false;
  }
}

export const arduinoService = new ArduinoService();