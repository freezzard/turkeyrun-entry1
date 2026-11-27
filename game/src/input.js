// Gobble Dash — input: keyboard state with edge-triggered presses, mouse position
// and clicks scaled into canvas coordinates, and a registry of clickable menu
// buttons the HUD declares each frame.
(function (GD) {
  const keysDown = new Set();
  const pressedOnce = new Set();
  const buttons = new Map();
  const mouse = { x: 0, y: 0, clicked: false, inside: false };

  function canvasPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const point = {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
    const scaled = point;
    return scaled;
  }

  GD.Input = {
    attach(canvas) {
      window.addEventListener('keydown', (event) => {
        const code = event.code;
        if (!keysDown.has(code)) {
          pressedOnce.add(code);
        }
        keysDown.add(code);
        const gameKey = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code);
        if (gameKey) {
          event.preventDefault();
        }
      });
      window.addEventListener('keyup', (event) => {
        keysDown.delete(event.code);
      });
      canvas.addEventListener('mousemove', (event) => {
        const point = canvasPoint(canvas, event);
        mouse.x = point.x;
        mouse.y = point.y;
        mouse.inside = true;
      });
      canvas.addEventListener('mouseleave', () => {
        mouse.inside = false;
      });
      canvas.addEventListener('mousedown', (event) => {
        const point = canvasPoint(canvas, event);
        mouse.x = point.x;
        mouse.y = point.y;
        mouse.clicked = true;
      });
    },
    down(...codes) {
      const hit = codes.some((code) => keysDown.has(code));
      return hit;
    },
    pressed(...codes) {
      const hit = codes.some((code) => pressedOnce.has(code));
      return hit;
    },
    declareButton(id, x, y, w, h) {
      buttons.set(id, { x, y, w, h });
    },
    buttonHovered(id) {
      const rect = buttons.get(id);
      if (!rect) {
        const missing = false;
        return missing;
      }
      const hovered = mouse.inside && mouse.x >= rect.x && mouse.x <= rect.x + rect.w && mouse.y >= rect.y && mouse.y <= rect.y + rect.h;
      return hovered;
    },
    buttonClicked(id) {
      const clicked = mouse.clicked && GD.Input.buttonHovered(id);
      return clicked;
    },
    endFrame() {
      pressedOnce.clear();
      mouse.clicked = false;
    },
  };
})(window.GD = window.GD || {});
