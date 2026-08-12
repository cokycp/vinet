
        (function () {
            const splash = document.getElementById("splash");
            const splashLogo = document.getElementById("splashLogo");
            const headerLogo = document.getElementById("logoImg");

            if (splashLogo && headerLogo) {
                splashLogo.src = headerLogo.src;
            }

            document.body.classList.add("locked");

            if (splash) {
                splash.addEventListener("animationend", (e) => {
                    if (e.target === splash) {
                        splash.style.display = "none";
                        document.body.classList.remove("locked");
                    }
                });
            } else {
                document.body.classList.remove("locked");
            }
        })();

        const numeroWhatsapp = "593987801886";
        const numeroWhatsappCita = "593987801886";

        const nombres = {
            tipo: {
                monofocal: "Monofocal",
                progresivo: "Progresivo convencional",
                progresivoTallado: "Progresivo tallado",
                bifocal: "Bifocal"
            },
            filtro: {
                blanco: "Antirreflejo",
                azul: "Antirreflejo + luz azul",
                foto: "Antirreflejo + fotocromático"
            },
            material: {
                cr39: "CR-39",
                policarbonato: "Policarbonato"
            },
            gama: {
                baja: "Gama baja",
                media: "Gama media",
                alta: "Gama alta"
            }
        };

        const recomendaciones = {
            cr39: "Recomendado para medidas no mayores de 2.50",
            policarbonato: "Recomendado para medidas no mayores de 4.50"
        };

        const preciosMonofocal = {
            cr39: {
                blanco: { hasta2: 25, hasta4: 30 },
                azul: { hasta2: 49, hasta4: 59 },
                foto: { hasta2: 62, hasta4: 66 }
            },
            policarbonato: {
                blanco: { hasta2: 39, hasta4: 48 },
                azul: { hasta2: 69, hasta4: 75 },
                foto: { hasta2: 109, hasta4: 113 }
            }
        };

        const preciosProgresivo = {
            cr39: { blanco: 70, azul: 99, foto: 105 },
            policarbonato: { blanco: 97, azul: 122, foto: 122 }
        };

        const preciosBifocal = {
            cr39: {
                blanco: { precio: 37, adicionMaxima: 3.5 },
                azul: { precio: 96, adicionMaxima: 3 },
                foto: { precio: 105, adicionMaxima: 3 }
            }
        };

        const preciosProgresivoTallado = {
            baja: 167,
            media: 192,
            alta: 276
        };

        const $ = id => document.getElementById(id);

        $("tipoLente").addEventListener("change", actualizarTipoLente);

        function actualizarTipoLente() {
            const tipo = $("tipoLente").value;
            const esProgresivoTallado = tipo === "progresivoTallado";
            const requiereAdicion =
                tipo === "progresivo" ||
                esProgresivoTallado ||
                tipo === "bifocal";

            $("adicionBox").style.display = requiereAdicion ? "block" : "none";
            $("gamaBox").style.display = esProgresivoTallado ? "block" : "none";
            $("astigmatismoNota").style.display =
                esProgresivoTallado ? "inline" : "none";

            actualizarFiltros(esProgresivoTallado);
        }

        function actualizarFiltros(esProgresivoTallado) {
            const filtro = $("filtro");
            const opcionesEspeciales = filtro.querySelectorAll(
                'option[value="azul"], option[value="foto"]'
            );

            opcionesEspeciales.forEach(opcion => {
                opcion.hidden = esProgresivoTallado;
                opcion.disabled = esProgresivoTallado;
            });

            if (esProgresivoTallado) {
                filtro.value = "blanco";
            }
        }

        $("material").addEventListener("change", () => {
            $("recomendacionMaterial").textContent =
                recomendaciones[$("material").value];
        });

        document.querySelectorAll(".incrementar, .decrementar").forEach(boton => {
            boton.addEventListener("click", () => {
                const campo = $(boton.dataset.target);
                const paso = Number(campo.step) || 0.25;
                const minimo = campo.min === "" ? -10 : Number(campo.min);
                const maximo = campo.max === "" ? 10 : Number(campo.max);
                const direccion = boton.classList.contains("incrementar") ? 1 : -1;

                let valor = (Number(campo.value) || 0) + direccion * paso;
                valor = Math.max(minimo, Math.min(maximo, valor));

                campo.value = valor.toFixed(2);
                campo.dispatchEvent(new Event("input", { bubbles: true }));
            });
        });

        $("calcular").addEventListener("click", calcularCotizacion);

        document.querySelectorAll("select, input").forEach(elemento => {
            elemento.addEventListener("input", () => {
                $("resultado").style.display = "none";
                $("error").style.display = "none";
            });
        });

        function obtenerPrecio(
            tipo,
            material,
            filtro,
            mayorEsferaPositiva,
            mayorEsferaNegativa,
            mayorCilindro,
            adicion,
            gama
        ) {
            if (tipo === "progresivoTallado") {
                if (mayorEsferaPositiva > 8 || mayorEsferaNegativa > 8) {
                    return null;
                }

                return preciosProgresivoTallado[gama];
            }

            if (tipo === "bifocal") {
                const configuracion = preciosBifocal[material]?.[filtro];

                if (
                    !configuracion ||
                    mayorEsferaPositiva > 3 ||
                    mayorEsferaNegativa > 2 ||
                    mayorCilindro > 0 ||
                    adicion > configuracion.adicionMaxima
                ) {
                    return null;
                }

                return configuracion.precio;
            }

            if (tipo === "progresivo") {
                const limiteMiopia = material === "cr39" ? 3 : 2;

                if (
                    mayorEsferaPositiva > 3 ||
                    mayorEsferaNegativa > limiteMiopia ||
                    mayorCilindro > 0
                ) {
                    return null;
                }

                return preciosProgresivo[material][filtro];
            }

            if (
                mayorEsferaPositiva > 6 ||
                mayorEsferaNegativa > 6 ||
                mayorCilindro > 4
            ) {
                return null;
            }

            const precios = preciosMonofocal[material][filtro];
            return mayorCilindro <= 2 ? precios.hasta2 : precios.hasta4;
        }

        function calcularCotizacion() {
            const tipo = $("tipoLente").value;
            const filtro = $("filtro").value;
            const material = $("material").value;
            const gama = $("gama").value;

            const esfOD = Number($("esfOD").value) || 0;
            const esfOI = Number($("esfOI").value) || 0;
            const cilOD = Math.abs(Number($("cilOD").value) || 0);
            const cilOI = Math.abs(Number($("cilOI").value) || 0);
            const adicion = Number($("adicion").value) || 0;

            const mayorEsferaPositiva = Math.max(esfOD, esfOI, 0);
            const mayorEsferaNegativa = Math.abs(Math.min(esfOD, esfOI, 0));
            const mayorCilindro = Math.max(cilOD, cilOI);

            const precio = obtenerPrecio(
                tipo,
                material,
                filtro,
                mayorEsferaPositiva,
                mayorEsferaNegativa,
                mayorCilindro,
                adicion,
                gama
            );

            if (precio === null) {
                if (tipo === "progresivo" && mayorCilindro > 0) {
                    mostrarError(
                        "Esta medida requiere un progresivo tallado. Seleccione esa opción o comuníquese con nosotros."
                    );
                } else if (tipo === "bifocal" && mayorCilindro > 0) {
                    mostrarError(
                        "Los lentes bifocales cotizados deben tener astigmatismo de 0.00."
                    );
                } else if (tipo === "bifocal" && material !== "cr39") {
                    mostrarError(
                        "Los lentes bifocales disponibles se fabrican únicamente en material CR-39."
                    );
                } else {
                    mostrarError(
                        "La graduación o adición excede las medidas disponibles. Comuníquese directamente con nosotros."
                    );
                }

                return;
            }

            const medidas = [
                `OD: ${esfOD.toFixed(2)} / ${cilOD.toFixed(2)}`,
                `OI: ${esfOI.toFixed(2)} / ${cilOI.toFixed(2)}`
            ].join(" | ");

            const detalleGama = tipo === "progresivoTallado"
                ? ` | ${nombres.gama[gama]}`
                : "";

            $("detalleTipo").textContent =
                nombres.tipo[tipo] + detalleGama;
            $("detalleFiltro").textContent = nombres.filtro[filtro];
            $("detalleMaterial").textContent = nombres.material[material];
            $("detalleMedidas").textContent =
                `${medidas}${tipo !== "monofocal" ? ` | ADD: +${adicion.toFixed(2)}` : ""}`;
            $("detalleBase").textContent = `Desde $${precio.toFixed(2)}`;
            $("precioTotal").textContent = precio.toFixed(2);

            $("error").style.display = "none";
            $("resultado").style.display = "block";
        }

        function mostrarError(mensaje) {
            $("error").textContent = mensaje;
            $("error").style.display = "block";
            $("resultado").style.display = "none";
        }

        function abrirWhatsapp(numero, mensaje) {
            window.open(
                `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`,
                "_blank"
            );
        }

        $("contactoWhatsapp").addEventListener("click", () => {
            abrirWhatsapp(
                numeroWhatsapp,
                "Hola, deseo consultar sobre lentes y recibir asesoría."
            );
        });

        $("solicitarCita").addEventListener("click", () => {
            const precio = $("precioTotal").textContent;

            const mensaje = [
                "Hola, deseo enviar esta cotización de lentes.",
                `Tipo: ${$("detalleTipo").textContent}`,
                `Tratamiento: ${$("detalleFiltro").textContent}`,
                `Material: ${$("detalleMaterial").textContent}`,
                `Medidas: ${$("detalleMedidas").textContent}`,
                `Precio final: $${precio}`,
                "",
                "Necesito una cita para continuar con mi cotización."
            ].join("\n");

            abrirWhatsapp(numeroWhatsappCita, mensaje);
        });

        actualizarTipoLente();
    