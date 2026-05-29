// URLs DE LOS DOS MICROSERVICIOS
const API_UMG = "https://umg-universidad-api-cjb2b4gqctdvepc2.centralus-01.azurewebsites.net/api/Universidad";
const API_BANCO = "https://bancafe-api-jeison-erapckbae2c2ewb7.centralus-01.azurewebsites.net/api/Transacciones";

let carnetSesionActual = "";

function mostrarPantalla(idPantalla) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(`pantalla-${idPantalla}`).classList.add('active');
    document.getElementById('btnSalir').style.display = idPantalla === 'login' ? 'none' : 'block';
}

function cerrarSesion() {
    carnetSesionActual = "";
    document.getElementById('loginCarnet').value = "";
    document.getElementById('loginPassAlumno').value = ""; // Limpiar la contraseña
    document.getElementById('loginPassword').value = "";
    mostrarPantalla('login');
}

// ==========================================
// 🎓 MÓDULO ESTUDIANTIL (CON CONTRASEÑA)
// ==========================================
async function loginEstudiante() {
    const carnet = document.getElementById('loginCarnet').value.trim();
    const password = document.getElementById('loginPassAlumno').value.trim();
    const alertBox = document.getElementById('loginAlumnoError');

    if (!carnet || !password) {
        mostrarAlerta(alertBox, "Debes ingresar tu carnet y contraseña.");
        return;
    }

    try {
        // 1. Verificamos que la clave sea correcta
        const resLogin = await fetch(`${API_UMG}/login-alumno`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ carnet: carnet, password: password })
        });

        if (resLogin.ok) {
            carnetSesionActual = carnet;

            // 2. Traemos la deuda
            const resDeuda = await fetch(`${API_UMG}/deuda/${carnet}`);
            const data = await resDeuda.json();

            document.getElementById('lblNombreAlumno').innerText = `Estudiante: ${data.estudiante}`;
            document.getElementById('lblCarreraAlumno').innerText = `Carrera: ${data.carrera}`;
            document.getElementById('lblDeudaTotal').innerText = `Q ${data.totalAPagar.toFixed(2)}`;

            if (data.totalAPagar > 0) {
                document.getElementById('lblDeudaTotal').style.color = '#e74c3c';
                document.getElementById('areaPago').style.display = 'block';
                document.getElementById('areaSolvente').style.display = 'none';
            } else {
                document.getElementById('lblDeudaTotal').style.color = '#27ae60';
                document.getElementById('areaPago').style.display = 'none';
                document.getElementById('areaSolvente').style.display = 'block';
            }

            mostrarPantalla('alumno');
            alertBox.style.display = 'none';
        } else {
            mostrarAlerta(alertBox, "Carnet o contraseña incorrectos.");
        }
    } catch (error) {
        mostrarAlerta(alertBox, "Error de red al conectar con Azure.");
    }
}

async function procesarPagoTarjeta() {
    const alertBox = document.getElementById('pagoExito');
    mostrarAlerta(alertBox, "Validando tarjeta con Bancafé...", '#f39c12', 'white');

    const deudaMonto = parseFloat(document.getElementById('lblDeudaTotal').innerText.replace('Q ', ''));

    // 1. Armar el paquete de datos de la tarjeta
    const payloadBanco = {
        numeroTarjeta: document.getElementById('tarjetaNum').value,
        mes: document.getElementById('tarjetaMes').value,
        anio: document.getElementById('tarjetaAnio').value,
        cvv: document.getElementById('tarjetaCVV').value,
        monto: deudaMonto
    };

    try {
        // 2. Viajar al Banco (Pasarela de Pagos)
        const resBanco = await fetch(`${API_BANCO}/pago-tarjeta`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payloadBanco)
        });

        const dataBanco = await resBanco.json();

        if (resBanco.ok) {
            // 3. El banco descontó el dinero. Ahora avisamos a la UMG.
            await fetch(`${API_UMG}/pagar/${carnetSesionActual}`, { method: 'PUT' });

            mostrarAlerta(alertBox, "¡Pago aprobado por Bancafé! Estás solvente.", '#d5f5e3', '#1e8449');
            document.getElementById('lblDeudaTotal').innerText = "Q 0.00";
            document.getElementById('lblDeudaTotal').style.color = '#27ae60';

            setTimeout(() => {
                document.getElementById('areaPago').style.display = 'none';
                document.getElementById('areaSolvente').style.display = 'block';
            }, 3000);
        } else {
            mostrarAlerta(alertBox, `Bancafé rechazó: ${dataBanco.error}`);
        }
    } catch (error) {
        mostrarAlerta(alertBox, "Error de comunicación bancaria.");
    }
}

// ==========================================
// 👩‍💻 MÓDULO ADMINISTRATIVO
// ==========================================
function loginAdmin() {
    const password = document.getElementById('loginPassword').value;
    const alertBox = document.getElementById('loginAdminError');

    if (password === "admin123") {
        mostrarPantalla('admin');
        alertBox.style.display = 'none';
    } else {
        mostrarAlerta(alertBox, "Contraseña administrativa incorrecta.");
    }
}

document.getElementById('formAlumno').addEventListener('submit', async function (e) {
    e.preventDefault();
    const alertBox = document.getElementById('logAlumno');
    mostrarAlerta(alertBox, "Registrando...", '#f39c12', 'white');

    const payload = {
        carnet: document.getElementById('regCarnet').value,
        nombreCompleto: document.getElementById('regNombre').value,
        carrera: document.getElementById('regCarrera').value
    };

    try {
        const res = await fetch(`${API_UMG}/registrar-alumno`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (res.ok) {
            // 💡 MOSTRAMOS LA CONTRASEÑA GENERADA
            mostrarAlerta(alertBox, `¡Alumno registrado!\nContraseña asignada: ${data.passwordGenerada}`, '#d5f5e3', '#1e8449');
            this.reset();
        } else { mostrarAlerta(alertBox, `Error: ${data.error}`, '#fadbd8', '#c0392b'); }
    } catch { mostrarAlerta(alertBox, "Error de red.", '#fadbd8', '#c0392b'); }
});

document.getElementById('formCuota').addEventListener('submit', async function (e) {
    e.preventDefault();
    const alertBox = document.getElementById('logCuota');
    mostrarAlerta(alertBox, "Asignando...", '#f39c12', 'white');

    const payload = {
        concepto: document.getElementById('cuotaConcepto').value,
        monto: parseFloat(document.getElementById('cuotaMonto').value),
        carnetEstudiante: document.getElementById('cuotaCarnet').value
    };

    try {
        const res = await fetch(`${API_UMG}/asignar-cuota`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        if (res.ok) {
            mostrarAlerta(alertBox, "¡Cuota generada con éxito!", '#d5f5e3', '#1e8449');
            this.reset();
        } else { mostrarAlerta(alertBox, "Error: Carnet no encontrado.", '#fadbd8', '#c0392b'); }
    } catch { mostrarAlerta(alertBox, "Error de red.", '#fadbd8', '#c0392b'); }
});

function mostrarAlerta(elemento, mensaje, bg = '#fadbd8', color = '#c0392b') {
    elemento.style.display = 'block';
    elemento.innerText = mensaje;
    elemento.style.backgroundColor = bg;
    elemento.style.color = color;
}