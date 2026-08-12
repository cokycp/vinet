
        const numeroWhatsapp = "593987801886";
        const numeroWhatsappCita = "593995176129";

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

        
console.log("mono cr39 blanco h2 (expect 25):", obtenerPrecio("monofocal","cr39","blanco",1,1,1,0,null));
console.log("mono policarbonato foto h4 (expect 113):", obtenerPrecio("monofocal","policarbonato","foto",1,1,3,0,null));
console.log("progresivo cr39 blanco (expect 70):", obtenerPrecio("progresivo","cr39","blanco",1,2,0,1.5,null));
console.log("progresivo cr39 negativo>3 (expect null):", obtenerPrecio("progresivo","cr39","blanco",1,4,0,1.5,null));
console.log("progresivoTallado gama baja (expect 167):", obtenerPrecio("progresivoTallado","cr39","blanco",1,1,1,1.5,"baja"));
console.log("bifocal cr39 blanco ok (expect 37):", obtenerPrecio("bifocal","cr39","blanco",1,1,0,3,null));
console.log("bifocal cr39 blanco add>max (expect null):", obtenerPrecio("bifocal","cr39","blanco",1,1,0,4,null));
console.log("monofocal esfera 7 (expect null):", obtenerPrecio("monofocal","cr39","blanco",7,1,1,0,null));
