// Efecto de partículas en el fondo
document.addEventListener('DOMContentLoaded', function() {
    // Verificar si ya existe un canvas de partículas
    let canvas = document.querySelector('canvas.particles-bg');
    
    if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.className = 'particles-bg';
    }
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId = null;
    
    // Estilos del canvas
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '-1'; // FONDO MÁS PROFUNDO
    canvas.style.pointerEvents = 'none';
    
    // Asegurarse de que está al principio del body
    if (!document.querySelector('canvas.particles-bg')) {
        document.body.insertBefore(canvas, document.body.firstChild);
    }
    
    function resizeCanvas() {
        canvas.width = window.innerWidth * 2;
        canvas.height = window.innerHeight * 2;
        ctx.scale(2, 2); // Para pantallas retina
    }
    
    function createParticles() {
        particles = [];
        const particleCount = Math.min(150, Math.floor(window.innerWidth / 8));
        
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * (canvas.width / 2),
                y: Math.random() * (canvas.height / 2),
                size: Math.random() * 2 + 0.5,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                color: Math.random() > 0.5 ? 
                      'rgba(0, 243, 255, 0.4)' : 
                      'rgba(108, 99, 255, 0.4)',
                alpha: Math.random() * 0.5 + 0.3
            });
        }
    }
    
    function drawParticles() {
        ctx.clearRect(0, 0, canvas.width / 2, canvas.height / 2);
        
        // Fondo con gradiente sutil
        const gradient = ctx.createLinearGradient(0, 0, canvas.width / 2, canvas.height / 2);
        gradient.addColorStop(0, 'rgba(5, 5, 10, 0.2)');
        gradient.addColorStop(1, 'rgba(10, 10, 15, 0.2)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width / 2, canvas.height / 2);
        
        // Dibujar partículas
        particles.forEach(particle => {
            // Mover partículas
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            // Rebotar en los bordes
            if (particle.x > canvas.width / 2 || particle.x < 0) {
                particle.speedX *= -1;
            }
            if (particle.y > canvas.height / 2 || particle.y < 0) {
                particle.speedY *= -1;
            }
            
            // Dibujar partícula
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fillStyle = particle.color;
            ctx.globalAlpha = particle.alpha;
            ctx.fill();
            ctx.globalAlpha = 1;
            
            // Conectar partículas cercanas (líneas)
            particles.forEach(otherParticle => {
                const dx = particle.x - otherParticle.x;
                const dy = particle.y - otherParticle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 120 && Math.random() > 0.7) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(0, 243, 255, ${0.15 * (1 - distance/120)})`;
                    ctx.lineWidth = 0.8;
                    ctx.moveTo(particle.x, particle.y);
                    ctx.lineTo(otherParticle.x, otherParticle.y);
                    ctx.stroke();
                }
            });
        });
    }
    
    function animate() {
        drawParticles();
        animationId = requestAnimationFrame(animate);
    }
    
    // Iniciar con delay para asegurar que todo cargó
    setTimeout(() => {
        resizeCanvas();
        createParticles();
        animate();
    }, 100);
    
    // Redimensionar al cambiar tamaño de ventana
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            resizeCanvas();
            createParticles();
        }, 250);
    });
    
    // Pausar animación cuando la pestaña no está visible
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        } else {
            if (!animationId) {
                animate();
            }
        }
    });
});