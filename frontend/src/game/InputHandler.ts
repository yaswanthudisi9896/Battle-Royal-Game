export class InputHandler {
  private keysPressed: Set<string> = new Set();
  public mouseX: number = 0;
  public mouseY: number = 0;
  private onAttackCallback?: (targetX: number, targetY: number) => void;
  private onDashCallback?: () => void;
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundMouseMove: (e: MouseEvent) => void;
  private boundMouseDown: (e: MouseEvent) => void;

  constructor(
    canvas: HTMLCanvasElement,
    onAttack?: (targetX: number, targetY: number) => void,
    onDash?: () => void
  ) {
    this.onAttackCallback = onAttack;
    this.onDashCallback = onDash;

    this.boundKeyDown = this.handleKeyDown.bind(this);
    this.boundKeyUp = this.handleKeyUp.bind(this);
    this.boundMouseMove = (e) => this.handleMouseMove(e, canvas);
    this.boundMouseDown = (e) => this.handleMouseDown(e, canvas);

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    canvas.addEventListener('mousemove', this.boundMouseMove);
    canvas.addEventListener('mousedown', this.boundMouseDown);
  }

  private handleKeyDown(e: KeyboardEvent) {
    // Prevent scrolling with arrows/space
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }

    const code = e.code;
    this.keysPressed.add(code);

    if (code === 'Space' && this.onDashCallback) {
      this.onDashCallback();
    }

    if ((code === 'KeyK' || code === 'KeyE') && this.onAttackCallback) {
      this.onAttackCallback(this.mouseX, this.mouseY);
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keysPressed.delete(e.code);
  }

  private handleMouseMove(e: MouseEvent, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    this.mouseX = (e.clientX - rect.left) * scaleX;
    this.mouseY = (e.clientY - rect.top) * scaleY;
  }

  private handleMouseDown(e: MouseEvent, canvas: HTMLCanvasElement) {
    if (e.button === 0 && this.onAttackCallback) {
      this.handleMouseMove(e, canvas);
      this.onAttackCallback(this.mouseX, this.mouseY);
    }
  }

  public getMovementVector(): { dx: number; dy: number } {
    let dx = 0;
    let dy = 0;

    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) dy -= 1;
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) dy += 1;
    if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) dx -= 1;
    if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) dx += 1;

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
      dx *= 0.7071;
      dy *= 0.7071;
    }

    return { dx, dy };
  }

  public destroy(canvas: HTMLCanvasElement) {
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    canvas.removeEventListener('mousemove', this.boundMouseMove);
    canvas.removeEventListener('mousedown', this.boundMouseDown);
  }
}
