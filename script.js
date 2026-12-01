/* =====================================
   CONFIGURACIÓN DEL JUEGO
===================================== */

const pantallas = document.querySelectorAll(".pantalla");

const escenario = document.getElementById("escenario");
const residuosContenedor = document.getElementById("residuos");
const zonaLimpieza = document.getElementById("zonaLimpieza");
const linterna = document.getElementById("linterna");
const contador = document.getElementById("contador");

let residuosRestantes = 0;
let dificultadActual = "";
let encuestasGuardadas = [];
let temporizadorInfografia = null;
let temporizadorVictoria = null;
let arrastrando = null;

let desplazamientoX = 0;
let desplazamientoY = 0;

let posicionInicialX = 0;
let posicionInicialY = 0;


/* =====================================
   CAMBIAR PANTALLAS
===================================== */

function cambiarPantalla(id) {

    pantallas.forEach(pantalla => {
        pantalla.classList.remove("activa");
    });

    document.getElementById(id).classList.add("activa");
}

function mostrarMenu() {
    detenerTemporizadores();
    cambiarPantalla("menu");
}

function detenerTemporizadores() {
    if (temporizadorInfografia !== null) {
        clearInterval(temporizadorInfografia);
        temporizadorInfografia = null;
    }

    if (temporizadorVictoria !== null) {
        clearTimeout(temporizadorVictoria);
        temporizadorVictoria = null;
    }
}

function volverMenu() {
    detenerTemporizadores();
    arrastrando = null;
    zonaLimpieza.classList.remove("activa");
    cambiarPantalla("menu");
}


/* =====================================
   INFOGRAFÍA PREVIA AL JUEGO
===================================== */

function mostrarInfografia(dificultad) {
    detenerTemporizadores();
    dificultadActual = dificultad;

    cambiarPantalla("infografia");

    const textoContador = document.getElementById("contadorInfografia");
    const boton = document.getElementById("btnContinuar");

    let tiempo = 10;
    boton.disabled = true;
    textoContador.textContent = `Podrás continuar en ${tiempo} segundos`;

    temporizadorInfografia = setInterval(() => {
        tiempo--;

        if (tiempo > 0) {
            textoContador.textContent = `Podrás continuar en ${tiempo} segundos`;
        } else {
            clearInterval(temporizadorInfografia);
            temporizadorInfografia = null;
            textoContador.textContent = "¡Ya puedes comenzar!";
            boton.disabled = false;
        }
    }, 1000);
}

function continuarJuego() {
    const boton = document.getElementById("btnContinuar");

    // Evita iniciar antes de terminar los 10 segundos.
    if (boton.disabled || !dificultadActual) {
        return;
    }

    detenerTemporizadores();
    iniciarJuego(dificultadActual);
}


/* =====================================
   INICIAR PARTIDA
===================================== */

function iniciarJuego(dificultad) {

    detenerTemporizadores();
    dificultadActual = dificultad;

    const cantidades = {
        basico: 5,
        intermedio: 8,
        avanzado: 12
    };

    residuosRestantes = cantidades[dificultad];

    contador.textContent = residuosRestantes;

    residuosContenedor.innerHTML = "";

    arrastrando = null;

    // CONFIGURAR LINTERNA

    if (dificultad === "basico") {

        linterna.style.display = "none";

    } else {

        linterna.style.display = "block";

        ajustarLinterna();
    }

    linterna.style.setProperty("--x", "50%");
    linterna.style.setProperty("--y", "50%");

    // TIPOS DE RESIDUOS

    const tiposResiduos = [
        "cigarro.png",
        "botella.png",
        "plastico.png",
        "basura.png",
        "cigarro.png",
        "botella.png",
        "plastico.png",
        "basura.png",
        "cigarro.png",
        "botella.png",
        "plastico.png",
        "basura.png"
    ];

    // CREAR RESIDUOS

    for (let i = 0; i < residuosRestantes; i++) {

        const residuo = document.createElement("div");

        residuo.classList.add("residuo");

        const imagen = document.createElement("img");

        imagen.src = "assets/img/" + tiposResiduos[i];

        imagen.alt = "Agente contaminante";

        imagen.classList.add("imagenResiduo");

        // DETECTAR SI UNA IMAGEN NO EXISTE

        imagen.onerror = function() {
            console.error("No se encontró la imagen:", imagen.src);
        };

        residuo.appendChild(imagen);

        // POSICIÓN ALEATORIA

        residuo.style.left =
            (15 + Math.random() * 70) + "%";

        residuo.style.top =
            (15 + Math.random() * 70) + "%";

        residuosContenedor.appendChild(residuo);

        activarArrastre(residuo);
    }

    cambiarPantalla("juego");
}


/* =====================================
   SISTEMA DE ARRASTRE
===================================== */

function activarArrastre(elemento) {

    elemento.addEventListener("pointerdown", function(e) {

        arrastrando = elemento;

        const rect = elemento.getBoundingClientRect();

        const escenarioRect = escenario.getBoundingClientRect();

        // GUARDAR POSICIÓN ORIGINAL

        posicionInicialX =
            parseFloat(elemento.style.left);

        posicionInicialY =
            parseFloat(elemento.style.top);

        // CALCULAR DESPLAZAMIENTO

        desplazamientoX =
            e.clientX - rect.left - rect.width / 2;

        desplazamientoY =
            e.clientY - rect.top - rect.height / 2;

        elemento.classList.add("arrastrando");

        // CAPTURAR EL MOVIMIENTO DEL PUNTERO

        elemento.setPointerCapture(e.pointerId);

        e.preventDefault();
    });


    elemento.addEventListener("pointermove", function(e) {

        if (arrastrando !== elemento) return;

        const rect = escenario.getBoundingClientRect();

        let x = e.clientX - rect.left - desplazamientoX;
        let y = e.clientY - rect.top - desplazamientoY;

        // MOVER RESIDUO

        elemento.style.left =
            (x / rect.width * 100) + "%";

        elemento.style.top =
            (y / rect.height * 100) + "%";

        // DETECTAR CERCANÍA A ZONA DE LIMPIEZA

        const zona = zonaLimpieza.getBoundingClientRect();

        const dentroZona =
            e.clientX >= zona.left &&
            e.clientX <= zona.right &&
            e.clientY >= zona.top &&
            e.clientY <= zona.bottom;

        zonaLimpieza.classList.toggle("activa", dentroZona);
    });


    elemento.addEventListener("pointerup", function(e) {

        if (arrastrando !== elemento) return;

        const zona = zonaLimpieza.getBoundingClientRect();

        const dentroZona =
            e.clientX >= zona.left &&
            e.clientX <= zona.right &&
            e.clientY >= zona.top &&
            e.clientY <= zona.bottom;

        if (dentroZona) {

            // ELIMINAR RESIDUO

            elemento.remove();

            residuosRestantes--;

            contador.textContent = residuosRestantes;

            comprobarVictoria();

        } else {

            // REGRESAR A LA POSICIÓN ORIGINAL

            elemento.style.left = posicionInicialX + "%";

            elemento.style.top = posicionInicialY + "%";
        }

        finalizarArrastre(elemento);
    });


    elemento.addEventListener("pointercancel", function() {

        if (arrastrando !== elemento) return;

        // RESTAURAR POSICIÓN

        elemento.style.left = posicionInicialX + "%";

        elemento.style.top = posicionInicialY + "%";

        finalizarArrastre(elemento);
    });

}


/* =====================================
   FINALIZAR ARRASTRE
===================================== */

function finalizarArrastre(elemento) {

    elemento.classList.remove("arrastrando");

    arrastrando = null;

    zonaLimpieza.classList.remove("activa");
}


/* =====================================
   MOVIMIENTO DE LA LINTERNA
===================================== */

escenario.addEventListener("pointermove", function(e) {

    if (dificultadActual === "basico") return;

    const rect = escenario.getBoundingClientRect();

    const x = e.clientX - rect.left;

    const y = e.clientY - rect.top;

    linterna.style.setProperty("--x", x + "px");

    linterna.style.setProperty("--y", y + "px");
});


/* =====================================
   AJUSTAR TAMAÑO DE LINTERNA
===================================== */

function ajustarLinterna() {

    let tamaño = 90;

    if (dificultadActual === "avanzado") {

        tamaño = 55;
    }

    linterna.style.background = `
        radial-gradient(
            circle ${tamaño}px at var(--x, 50%) var(--y, 50%),
            transparent 0%,
            rgba(0,0,0,0.20) 50%,
            rgba(0,0,0,0.97) 100%
        )
    `;
}


/* =====================================
   COMPROBAR VICTORIA
===================================== */

function comprobarVictoria() {
    if (residuosRestantes === 0 && temporizadorVictoria === null) {
        linterna.style.display = "none";

        temporizadorVictoria = setTimeout(() => {
            temporizadorVictoria = null;
            cambiarPantalla("completado");
        }, 500);
    }
}


/* =====================================
   SISTEMA DE ENCUESTAS
===================================== */

function mostrarEncuesta() {
    cambiarPantalla("encuesta");
}

// Las preguntas se guardan completas para que el historial sea claro.
const preguntasEncuesta = [
    {
        campo: "pregunta1",
        texto: "¿Qué tan importante consideras evitar la contaminación del aire?"
    },
    {
        campo: "pregunta2",
        texto: "¿Conocías los efectos de los agentes contaminantes NO2, SO2, O3 y CO?"
    },
    {
        campo: "pregunta3",
        texto: "¿Consideras que el juego te ayudó a comprender los efectos de la contaminación en los pulmones?"
    },
    {
        campo: "pregunta4",
        texto: "¿Estarías dispuesto a cambiar tus hábitos para reducir la contaminación?"
    }
];

function obtenerRegistros() {
    try {
        const datos = localStorage.getItem("registrosPulmo");
        const registros = datos ? JSON.parse(datos) : [];
        return Array.isArray(registros) ? registros : [];
    } catch (error) {
        console.error("No se pudieron leer los registros:", error);
        return [];
    }
}

document.getElementById("formEncuesta").addEventListener("submit", function(event) {
    event.preventDefault();

    if (!this.reportValidity()) {
        return;
    }

    const respuestas = new FormData(this);

    const encuesta = {
        numero: Date.now(),
        fecha: new Date().toLocaleString("es-MX"),
        dificultad: dificultadActual,
        respuestas: preguntasEncuesta.map(pregunta => ({
            pregunta: pregunta.texto,
            respuesta: respuestas.get(pregunta.campo)
        }))
    };

    const registros = obtenerRegistros();
    registros.push(encuesta);

    try {
        localStorage.setItem("registrosPulmo", JSON.stringify(registros));
        alert("¡Encuesta registrada correctamente!");
        this.reset();
        volverMenu();
    } catch (error) {
        console.error("No se pudo guardar la encuesta:", error);
        alert("No se pudo guardar la encuesta. Revisa el almacenamiento disponible en tu dispositivo.");
    }
});


/* =====================================
   CONSULTAR REGISTROS
===================================== */

function abrirRegistros() {
    cambiarPantalla("registros");
    mostrarRegistros();
}

function mostrarRegistros() {
    const contenedor = document.getElementById("listaRegistros");
    const registros = obtenerRegistros();

    contenedor.innerHTML = "";

    if (registros.length === 0) {
        contenedor.textContent = "Todavía no hay encuestas registradas.";
        return;
    }

    registros.slice().reverse().forEach((registro, index) => {
        const tarjeta = document.createElement("article");
        tarjeta.classList.add("tarjeta-registro");

        const titulo = document.createElement("h3");
        titulo.textContent = `ENCUESTA #${registros.length - index}`;
        tarjeta.appendChild(titulo);

        const fecha = document.createElement("p");
        fecha.textContent = `Fecha: ${registro.fecha || "No disponible"}`;
        tarjeta.appendChild(fecha);

        const dificultad = document.createElement("p");
        dificultad.textContent = `Dificultad: ${registro.dificultad || "No disponible"}`;
        tarjeta.appendChild(dificultad);

        // Compatibilidad con registros anteriores y con el nuevo formato.
        if (Array.isArray(registro.respuestas)) {
            registro.respuestas.forEach((dato) => {
                const bloque = document.createElement("div");
                bloque.classList.add("respuesta-registro");

                const pregunta = document.createElement("p");
                pregunta.classList.add("texto-pregunta");
                pregunta.textContent = dato.pregunta;

                const respuesta = document.createElement("p");
                respuesta.classList.add("texto-respuesta");
                respuesta.textContent = `Respuesta: ${dato.respuesta}`;

                bloque.appendChild(pregunta);
                bloque.appendChild(respuesta);
                tarjeta.appendChild(bloque);
            });
        } else {
            preguntasEncuesta.forEach((pregunta) => {
                const bloque = document.createElement("div");
                bloque.classList.add("respuesta-registro");

                const preguntaTexto = document.createElement("p");
                preguntaTexto.classList.add("texto-pregunta");
                preguntaTexto.textContent = pregunta.texto;

                const respuestaTexto = document.createElement("p");
                respuestaTexto.classList.add("texto-respuesta");
                respuestaTexto.textContent =
                    `Respuesta: ${registro[pregunta.campo] || "Sin respuesta"}`;

                bloque.appendChild(preguntaTexto);
                bloque.appendChild(respuestaTexto);
                tarjeta.appendChild(bloque);
            });
        }

        contenedor.appendChild(tarjeta);
    });
}


/* =====================================
   REGISTRO DE APLICACIÓN OFFLINE
===================================== */

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            const registro = await navigator.serviceWorker.register("./sw.js");

            console.log(
                "Aplicación offline registrada correctamente:",
                registro.scope
            );

        } catch (error) {

            console.error(
                "Error al registrar la aplicación offline:",
                error
            );

        }

    });

}