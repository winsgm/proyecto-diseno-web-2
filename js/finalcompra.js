document.addEventListener('DOMContentLoaded', function() {
    console.log("=== FINALCOMPRA.JS CARGADO ===");
    
    // ===================================================================
    // ELEMENTOS DEL DOM
    // ===================================================================
    const modalProcesando = document.getElementById('modalProcesando');
    const confirmacionFinal = document.getElementById('confirmacionFinal');
    const motoAnimada = document.getElementById('motoAnimada');
    const progresoBar = document.getElementById('progresoBar');
    const progresoTexto = document.getElementById('progresoTexto');
    const btnVolverInicio = document.getElementById('btnVolverInicio');
    
    // Elementos de confirmación
    const confNumeroPedido = document.getElementById('confNumeroPedido');
    const confTotalPedido = document.getElementById('confTotalPedido');
    const confFechaPedido = document.getElementById('confFechaPedido');
    
    // ===================================================================
    // VARIABLES GLOBALES
    // ===================================================================
    let pedidoData = {};
    let userData = {};
    
    // ===================================================================
    // INICIALIZACIÓN
    // ===================================================================
    async function init() {
        // Ocultar confirmación al inicio
        confirmacionFinal.style.display = 'none';
        
        // Cargar datos del pedido
        await cargarDatosPedido();
        
        if (!pedidoData || Object.keys(pedidoData).length === 0) {
            // Si no hay datos, redirigir al carrito
            setTimeout(() => window.location.href = 'carrito.html', 2000);
            return;
        }
        
        // Iniciar proceso de compra
        await iniciarProcesoCompra();
    }
    
    // ===================================================================
    // FUNCIONES DE CARGA DE DATOS
    // ===================================================================
    async function cargarDatosPedido() {
        try {
            // Intentar obtener datos del pedido pendiente
            const pendingPurchase = JSON.parse(localStorage.getItem('pendingPurchase') || '{}');
            
            if (Object.keys(pendingPurchase).length > 0) {
                pedidoData = pendingPurchase;
                console.log("Datos del pedido cargados:", pedidoData);
                
                // Cargar datos del usuario
                await cargarDatosUsuario();
                
                return true;
            } else {
                console.log("No hay datos de pedido");
                return false;
            }
        } catch (error) {
            console.error("Error cargando datos del pedido:", error);
            return false;
        }
    }
    
    async function cargarDatosUsuario() {
        try {
            // Intentar obtener usuario
            const user = JSON.parse(localStorage.getItem('user'));
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            const allUsers = JSON.parse(localStorage.getItem('allUsers') || '[]');
            
            if (user && user.loggedIn) {
                userData = user;
            } else if (currentUser) {
                userData = currentUser;
            } else if (allUsers.length > 0) {
                userData = allUsers[allUsers.length - 1];
            } else {
                userData = {
                    name: 'Cliente',
                    email: 'No registrado'
                };
            }
        } catch (error) {
            console.error("Error cargando usuario:", error);
            userData = { name: 'Cliente', email: 'No disponible' };
        }
    }
    
    // ===================================================================
    // PROCESO DE COMPRA
    // ===================================================================
    async function iniciarProcesoCompra() {
        console.log("Iniciando proceso de compra...");
        
        // Iniciar animación
        iniciarAnimacionMoto();
        
        // Proceso paso a paso
        await actualizarProgreso(10, "Validando información del pago...", 1000);
        await actualizarProgreso(30, "Procesando el pago...", 1500);
        await actualizarProgreso(50, "Confirmando transacción...", 1200);
        await actualizarProgreso(70, "Generando factura...", 1000);
        await actualizarProgreso(90, "Preparando confirmación...", 800);
        await actualizarProgreso(100, "¡Pedido completado!", 500);
        
        // Esperar a que termine la animación de la moto
        await esperar(2000);
        
        // Generar y descargar factura
        await generarFacturaPDF();
        
        // Mostrar confirmación final
        mostrarConfirmacionFinal();
    }
    
    function iniciarAnimacionMoto() {
        if (motoAnimada) {
            motoAnimada.style.animation = 'moverMoto 3s linear infinite';
        }
    }
    
    async function actualizarProgreso(porcentaje, texto, duracion) {
        if (progresoBar) {
            progresoBar.style.width = `${porcentaje}%`;
        }
        if (progresoTexto) {
            progresoTexto.textContent = texto;
        }
        await esperar(duracion);
    }
    
    function esperar(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    // ===================================================================
    // GENERAR FACTURA PDF
    // ===================================================================
    async function generarFacturaPDF() {
        console.log("Generando factura PDF...");
        
        // Crear contenido de la factura en formato texto
        const facturaTxt = generarFacturaTexto();
        
        // Guardar en localStorage para acceso posterior
        localStorage.setItem('ultimaFactura', facturaTxt);
        
        // Crear y descargar archivo .txt
        try {
            const blob = new Blob([facturaTxt], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `factura-${pedidoData.numeroPedido}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            console.log("Factura descargada exitosamente");
            return true;
        } catch (error) {
            console.error("Error descargando factura:", error);
            return false;
        }
    }
    
    function generarFacturaTexto() {
        const fecha = new Date().toLocaleString('es-ES');
        
        let factura = `========================================\n`;
        factura += `           RESPUESTOSWEB\n`;
        factura += `    Tu tienda de repuestos para motos\n`;
        factura += `========================================\n\n`;
        factura += `FACTURA #: ${pedidoData.numeroPedido}\n`;
        factura += `FECHA: ${fecha}\n`;
        factura += `========================================\n\n`;
        factura += `INFORMACIÓN DEL CLIENTE:\n`;
        factura += `------------------------\n`;
        factura += `Nombre: ${userData.name || 'No proporcionado'}\n`;
        factura += `Email: ${userData.email || 'No proporcionado'}\n`;
        factura += `Teléfono: ${userData.phone || 'No proporcionado'}\n`;
        factura += `Dirección: ${userData.address || 'No proporcionada'}\n\n`;
        factura += `========================================\n`;
        factura += `DETALLE DEL PEDIDO:\n`;
        factura += `------------------------\n`;
        
        const carritoData = pedidoData.carrito || [];
        carritoData.forEach((producto, index) => {
            const subtotal = producto.precio * (producto.cantidad || 1);
            factura += `${index + 1}. ${producto.nombre}\n`;
            factura += `   Cantidad: ${producto.cantidad || 1}\n`;
            factura += `   Precio unitario: $${producto.precio.toFixed(2)}\n`;
            factura += `   Subtotal: $${subtotal.toFixed(2)}\n\n`;
        });
        
        factura += `========================================\n`;
        factura += `RESUMEN DE COMPRA:\n`;
        factura += `------------------------\n`;
        factura += `Subtotal productos: $${pedidoData.subtotal.toFixed(2)}\n`;
        
        if (pedidoData.descuento > 0) {
            factura += `Descuento (10%): -$${pedidoData.descuento.toFixed(2)}\n`;
        }
        
        factura += `Envío: GRATIS\n`;
        factura += `----------------------------------------\n`;
        factura += `TOTAL A PAGAR: $${pedidoData.total.toFixed(2)}\n\n`;
        factura += `========================================\n`;
        factura += `INFORMACIÓN DE PAGO:\n`;
        factura += `------------------------\n`;
        factura += `Método: ${pedidoData.metodoPago || 'No especificado'}\n`;
        factura += `Estado: PAGADO\n`;
        factura += `Fecha de pago: ${fecha}\n\n`;
        factura += `========================================\n`;
        factura += `NOTAS:\n`;
        factura += `------------------------\n`;
        factura += `• El envío se realizará en 24-48 horas hábiles\n`;
        factura += `• Puedes rastrear tu pedido con el número: ${pedidoData.numeroPedido}\n`;
        factura += `• Para consultas: wgarridomontano@gmail.com\n`;
        factura += `• Teléfono: +591 78570322\n`;
        factura += `========================================\n\n`;
        factura += `¡Gracias por tu compra!\n`;
        factura += `RespuestosWeb - Confianza sobre ruedas\n`;
        
        return factura;
    }
    
    // ===================================================================
    // MOSTRAR CONFIRMACIÓN FINAL
    // ===================================================================
    function mostrarConfirmacionFinal() {
        console.log("Mostrando confirmación final...");
        
        // Ocultar modal de procesamiento
        if (modalProcesando) {
            modalProcesando.classList.remove('active');
            modalProcesando.style.display = 'none';
        }
        
        // Actualizar datos en la confirmación
        if (confNumeroPedido) {
            confNumeroPedido.textContent = pedidoData.numeroPedido || 'No disponible';
        }
        
        if (confTotalPedido) {
            confTotalPedido.textContent = `$${pedidoData.total?.toFixed(2) || '0.00'}`;
        }
        
        if (confFechaPedido) {
            const fecha = new Date();
            confFechaPedido.textContent = fecha.toLocaleDateString('es-ES');
        }
        
        // Mostrar confirmación
        confirmacionFinal.style.display = 'block';
        
        // Limpiar localStorage
        limpiarDatosCompra();
    }
    
    function limpiarDatosCompra() {
        // Limpiar carrito y datos de compra pendiente
        localStorage.removeItem('carrito');
        localStorage.removeItem('pendingPurchase');
        
        // Disparar evento para actualizar contador del carrito
        window.dispatchEvent(new Event('carritoActualizado'));
        
        console.log("Datos de compra limpiados");
    }
    
    // ===================================================================
    // CONFIGURACIÓN DE EVENTOS
    // ===================================================================
    function configurarEventos() {
        // Botón volver al inicio
        if (btnVolverInicio) {
            btnVolverInicio.addEventListener('click', function() {
                window.location.href = 'index.html';
            });
        }
        
        // Permitir atrás con tecla ESC
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                window.location.href = 'index.html';
            }
        });
    }
    
    // ===================================================================
    // INICIALIZAR
    // ===================================================================
    configurarEventos();
    init();
});