const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let audioCtx;
let analyzer;
let data;

file.onchange = () => {
    if (!file.isDefaultNamespace.length) return;

    audio.src = URL.createObjectURL(file.files[0]);
}

audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext();

    const source = audioCtx.createMediaElementSource(audio);
    analyzer = audioCtx.createAnalyser();
    
    source.connect(analyzer);
    analyzer.connect(audioCtx.destination);

    analyzer.fftSize = 1024;

    data = new Uint8Array(analyzer.frequencyBinCount);

    draw();
}

audioCtx.resume();

};

function draw() {
    analyzer.getByteFrequencyData(data);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Average bass bins for a gentle room-pulse
    let bass = 0;
    for (let i = 0; i < 12; i++) bass += data[i];
    bass = bass / (12 * 255);

    const points = 1416;
    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, "#38bdf8");
    grad.addColorStop(0.5, "#a855f7");
    grad.addColorStop(1, "#f472b6");

    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let i = 0; i <= points; i++) {
        const idx = Math.floor((i / points) * (data.length * 0.65));
        const x = (i / points) * canvas.width;
        const y = canvas.height - (data[idx] / 255) * (canvas.height * 0.85) - 10;
        ctx.lineTo(x, y);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.35;
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.lineWidth = 3;
    ctx.strokeStyle = grad;
    ctx.stroke();

    requestAnimationFrame(draw);
}

ctx.fillRect(0,0,50,100);