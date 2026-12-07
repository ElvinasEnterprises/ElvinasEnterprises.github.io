/**
 * custom.js — 11 laboratorinis darbas „JavaScript formos"
 * Elvinas Bražionis, DI sistemos, VILNIUS TECH
 *
 * Visas šio darbo JavaScript kodas aprašytas tik šiame faile.
 * Šablono failai main.js ir validate.js nekeičiami.
 *
 * TURINYS
 *   1. Laukų aprašas
 *   2. Tikrinimo (validacijos) funkcijos
 *   3. Telefono numerio formatavimas realiu laiku
 *   4. Klaidų rodymas ir „Siųsti" mygtuko būsena
 *   5. Formos pateikimas: objektas, konsolė, išvedimas, vidurkis
 *   6. Formos išvalymas
 */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {

    var forma = document.getElementById("cv-contact-form");
    if (!forma) {
      return;
    }

    var siustiMygtukas = document.getElementById("cv-submit");
    var isvalytiMygtukas = document.getElementById("cv-reset");
    var rezultatoBlokas = document.getElementById("cv-result");
    var rezultatoSarasas = document.getElementById("cv-result-list");
    var vidurkioEilute = document.getElementById("cv-average");

    /* Leidžiamos tik raidės (su lietuviškomis), tarpas ir brūkšnelis */
    var RAIDES = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž]+(?:[ -][A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž]+)*$/;
    /* Paprastas el. pašto formato tikrinimas */
    var PASTAS = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

    /*----------------------------------------------------------
      1. Laukų aprašas
         raktas   — savybės pavadinimas JavaScript objekte
         etikete  — kaip laukas vadinamas išvedant duomenis
    ----------------------------------------------------------*/
    var laukai = [
      { id: "cv-vardas", raktas: "vardas", etikete: "Vardas", tikrinti: tikrintiRaides },
      { id: "cv-pavarde", raktas: "pavarde", etikete: "Pavardė", tikrinti: tikrintiRaides },
      { id: "cv-pastas", raktas: "pastas", etikete: "El. paštas", tikrinti: tikrintiPasta },
      { id: "cv-telefonas", raktas: "telefonas", etikete: "Tel. Numeris", tikrinti: tikrintiTelefona },
      { id: "cv-adresas", raktas: "adresas", etikete: "Adresas", tikrinti: tikrintiNetuscia },
      { id: "cv-k1", raktas: "k1", etikete: "1 klausimas", tikrinti: tikrintiIvertinima },
      { id: "cv-k2", raktas: "k2", etikete: "2 klausimas", tikrinti: tikrintiIvertinima },
      { id: "cv-k3", raktas: "k3", etikete: "3 klausimas", tikrinti: tikrintiIvertinima }
    ];

    laukai.forEach(function (laukas) {
      laukas.elementas = document.getElementById(laukas.id);
      laukas.klaidosVieta = document.getElementById("err-" + laukas.raktas);
    });

    /*----------------------------------------------------------
      2. Tikrinimo funkcijos
         Kiekviena grąžina klaidos tekstą arba tuščią eilutę,
         jei lauko reikšmė tinkama.
    ----------------------------------------------------------*/
    function tikrintiNetuscia(reiksme) {
      return reiksme.trim() === "" ? "Šis laukas yra privalomas." : "";
    }

    function tikrintiRaides(reiksme) {
      if (reiksme.trim() === "") {
        return "Šis laukas yra privalomas.";
      }
      if (!RAIDES.test(reiksme.trim())) {
        return "Leidžiamos tik raidės.";
      }
      return "";
    }

    function tikrintiPasta(reiksme) {
      if (reiksme.trim() === "") {
        return "Šis laukas yra privalomas.";
      }
      if (!PASTAS.test(reiksme.trim())) {
        return "Neteisingas el. pašto formatas.";
      }
      return "";
    }

    function tikrintiTelefona(reiksme) {
      if (reiksme.trim() === "") {
        return "Šis laukas yra privalomas.";
      }
      var skaitmenys = reiksme.replace(/\D/g, "");
      /* +370 6xx xxxxx — 370 ir dar 8 skaitmenys, prasidedantys 6 */
      if (skaitmenys.length !== 11 || skaitmenys.slice(0, 4) !== "3706") {
        return "Formatas turi būti +370 6xx xxxxx.";
      }
      return "";
    }

    function tikrintiIvertinima(reiksme) {
      if (reiksme.trim() === "") {
        return "Įveskite įvertinimą.";
      }
      var skaicius = Number(reiksme);
      if (!Number.isInteger(skaicius)) {
        return "Įveskite sveikąjį skaičių.";
      }
      if (skaicius < 1 || skaicius > 10) {
        return "Reikšmė turi būti nuo 1 iki 10.";
      }
      return "";
    }

    /*----------------------------------------------------------
      3. Telefono numerio formatavimas realiu laiku
         Vartotojas rašo tik skaitmenis, o „+370" ir tarpai
         pridedami automatiškai. Ilgis apribotas iki 8 skaitmenų
         po šalies kodo.
    ----------------------------------------------------------*/
    function formuotiTelefona(ivestis) {
      var skaitmenys = ivestis.replace(/\D/g, "");

      if (skaitmenys.indexOf("370") === 0) {
        skaitmenys = skaitmenys.slice(3);
      } else if (skaitmenys.indexOf("8") === 0) {
        skaitmenys = skaitmenys.slice(1);
      }

      skaitmenys = skaitmenys.slice(0, 8);

      if (skaitmenys === "") {
        return "";
      }
      if (skaitmenys.length <= 3) {
        return "+370 " + skaitmenys;
      }
      return "+370 " + skaitmenys.slice(0, 3) + " " + skaitmenys.slice(3);
    }

    /*----------------------------------------------------------
      4. Klaidų rodymas ir mygtuko būsena
    ----------------------------------------------------------*/
    function patikrintiLauka(laukas, rodytiKlaida) {
      var klaida = laukas.tikrinti(laukas.elementas.value);

      if (rodytiKlaida && klaida !== "") {
        laukas.elementas.classList.add("cv-invalid");
        laukas.elementas.classList.remove("cv-valid");
        laukas.klaidosVieta.textContent = klaida;
      } else {
        laukas.elementas.classList.remove("cv-invalid");
        laukas.klaidosVieta.textContent = "";
        if (klaida === "") {
          laukas.elementas.classList.add("cv-valid");
        } else {
          laukas.elementas.classList.remove("cv-valid");
        }
      }
      return klaida === "";
    }

    function atnaujintiMygtuka() {
      var viskasGerai = laukai.every(function (laukas) {
        return laukas.tikrinti(laukas.elementas.value) === "";
      });
      siustiMygtukas.disabled = !viskasGerai;
    }

    laukai.forEach(function (laukas) {
      laukas.elementas.addEventListener("input", function () {
        /* Telefono laukas papildomai formatuojamas kiekvieną kartą */
        if (laukas.raktas === "telefonas") {
          laukas.elementas.value = formuotiTelefona(laukas.elementas.value);
        }
        /* Klaida rodoma tik tada, kai lauke jau kažkas įvesta */
        patikrintiLauka(laukas, laukas.elementas.value.trim() !== "");
        atnaujintiMygtuka();
      });

      /* Išėjus iš lauko klaida rodoma visada, net jei laukas tuščias */
      laukas.elementas.addEventListener("blur", function () {
        patikrintiLauka(laukas, true);
      });
    });

    /*----------------------------------------------------------
      5. Formos pateikimas
    ----------------------------------------------------------*/
    forma.addEventListener("submit", function (ivykis) {
      /* 4a — sustabdomas numatytasis pateikimas, puslapis neperkraunamas */
      ivykis.preventDefault();

      var viskasGerai = true;
      laukai.forEach(function (laukas) {
        if (!patikrintiLauka(laukas, true)) {
          viskasGerai = false;
        }
      });
      if (!viskasGerai) {
        return;
      }

      /* 4b — visos reikšmės surenkamos į JavaScript objektą */
      var duomenys = {};
      laukai.forEach(function (laukas) {
        var reiksme = laukas.elementas.value.trim();
        duomenys[laukas.raktas] = laukas.raktas.charAt(0) === "k" ? Number(reiksme) : reiksme;
      });

      /* 5 — trijų klausimų įvertinimų vidurkis */
      var vidurkis = (duomenys.k1 + duomenys.k2 + duomenys.k3) / 3;
      duomenys.vidurkis = Number(vidurkis.toFixed(2));

      /* 4c — objektas išvedamas naršyklės konsolėje */
      console.log("Formos duomenys:", duomenys);

      /* 4d — tos pačios reikšmės pavaizduojamos formos apačioje */
      rezultatoSarasas.innerHTML = "";
      laukai.forEach(function (laukas) {
        var eilute = document.createElement("li");
        var pavadinimas = document.createElement("span");
        pavadinimas.className = "cv-result-key";
        pavadinimas.textContent = laukas.etikete + ":";
        eilute.appendChild(pavadinimas);

        if (laukas.raktas === "pastas") {
          var nuoroda = document.createElement("a");
          nuoroda.href = "mailto:" + duomenys.pastas;
          nuoroda.textContent = duomenys.pastas;
          eilute.appendChild(nuoroda);
        } else {
          var tekstas = document.createElement("span");
          tekstas.textContent = String(duomenys[laukas.raktas]);
          eilute.appendChild(tekstas);
        }

        rezultatoSarasas.appendChild(eilute);
      });

      /* 5 — vidurkis formatu „Vardas Pavardė: vidurkis" */
      vidurkioEilute.textContent = duomenys.vardas + " " + duomenys.pavarde +
        ": " + duomenys.vidurkis.toFixed(2);

      rezultatoBlokas.hidden = false;
    });

    /*----------------------------------------------------------
      6. Formos išvalymas — be puslapio perkrovimo
    ----------------------------------------------------------*/
    isvalytiMygtukas.addEventListener("click", function () {
      forma.reset();

      laukai.forEach(function (laukas) {
        laukas.elementas.classList.remove("cv-invalid", "cv-valid");
        laukas.klaidosVieta.textContent = "";
      });

      rezultatoSarasas.innerHTML = "";
      vidurkioEilute.textContent = "";
      rezultatoBlokas.hidden = true;

      siustiMygtukas.disabled = true;
      laukai[0].elementas.focus();
    });

    /* Pradinė būsena — mygtukas neaktyvus */
    atnaujintiMygtuka();
  });

})();

/**
 * ============================================================
 * 12 laboratorinis darbas — „JavaScript funkcijų taikymas"
 * Interaktyvus vartotojo kompetencijų pažangos modulis
 *
 * FUNKCIJOS
 *   nustatytiLygi()        — pagal XP grąžina lygį ir rangą
 *   suskaiciuotiXp()       — bendras XP iš „Atlikta" būsenos įgūdžių
 *   atvaizduotiKorteles()  — dinamiškai sukuria įgūdžių korteles
 *   atnaujintiPazanga()    — XP, lygis, rangas ir progreso juosta
 *   atnaujintiStatistika() — bendras, atliktų skaičius ir procentas
 *   atnaujintiAvatara()    — ikonėlės keitimas pagal lygį (if / else)
 *   atvaizduotiPasiekimus()— pasiekimų kortelės ir jų būsena
 *   issaugotiBusenas()     — įrašymas į naršyklės vietinę saugyklą
 *   atkurtiBusenas()       — atkūrimas iš vietinės saugyklos
 *   perpiesti()            — visų modulio dalių perskaičiavimas
 * ============================================================
 */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {

    var modulis = document.getElementById("pazanga");
    if (!modulis) {
      return;
    }

    var SAUGYKLOS_RAKTAS = "cv-igudziu-busenos";
    var BUSENOS = ["Planuojama", "Mokomasi", "Atlikta"];

    /* Lygių ir rangų lentelė (4b punktas) */
    var LYGIAI = [
      { lygis: 1, nuo: 0, iki: 50, rangas: "Pradedantysis" },
      { lygis: 2, nuo: 50, iki: 150, rangas: "Praktikantas" },
      { lygis: 3, nuo: 150, iki: 300, rangas: "Specialistas" },
      { lygis: 4, nuo: 300, iki: Infinity, rangas: "Profesionalas" }
    ];

    /* 2a — įgūdžiai aprašyti masyve, sudarytame iš objektų.
       XP reikšmės nuo 20 iki 80, bendra suma 450 (reikalaujama ne mažiau 300). */
    var igudziai = [
      { id: "python", pavadinimas: "Python", busena: "Atlikta", xp: 80 },
      { id: "duomenys", pavadinimas: "Duomenų analizė", busena: "Atlikta", xp: 60 },
      { id: "git", pavadinimas: "Git ir GitHub", busena: "Atlikta", xp: 40 },
      { id: "matlab", pavadinimas: "MATLAB", busena: "Atlikta", xp: 30 },
      { id: "ml", pavadinimas: "Mašininis mokymasis", busena: "Mokomasi", xp: 70 },
      { id: "sql", pavadinimas: "SQL duomenų bazės", busena: "Mokomasi", xp: 50 },
      { id: "js", pavadinimas: "JavaScript", busena: "Planuojama", xp: 40 },
      { id: "dl", pavadinimas: "Gilieji neuroniniai tinklai", busena: "Planuojama", xp: 80 }
    ];

    /* Pasiekimai (papildoma užduotis) */
    var pasiekimai = [
      {
        id: "atradejas",
        pavadinimas: "Įgūdžių atradėjas",
        aprasymas: "Atlikite bent 1 įgūdį",
        zenklas: "bi-compass",
        salyga: function (b) { return b.atlikta >= 1; }
      },
      {
        id: "meistras",
        pavadinimas: "Įgūdžių meistras",
        aprasymas: "Atlikite bent 4 įgūdžius",
        zenklas: "bi-award",
        salyga: function (b) { return b.atlikta >= 4; }
      },
      {
        id: "ekspertas",
        pavadinimas: "Įgūdžių ekspertas",
        aprasymas: "Pasiekite 4 lygį",
        zenklas: "bi-trophy",
        salyga: function (b) { return b.lygis >= 4; }
      }
    ];

    /*----------------------------------------------------------
      Pagalbinė: būsenos pavadinimas -> konteinerio id dalis
    ----------------------------------------------------------*/
    function busenosRaktas(busena) {
      if (busena === "Planuojama") { return "planuojama"; }
      if (busena === "Mokomasi") { return "mokomasi"; }
      return "atlikta";
    }

    /*----------------------------------------------------------
      1 funkcija — lygio ir rango nustatymas pagal XP
    ----------------------------------------------------------*/
    function nustatytiLygi(xp) {
      var rastas = LYGIAI[0];
      LYGIAI.forEach(function (eilute) {
        if (xp >= eilute.nuo) {
          rastas = eilute;
        }
      });
      return rastas;
    }

    /*----------------------------------------------------------
      2 funkcija — bendras XP.
      3c ir 3d punktai: skaičiuojami tik „Atlikta" būsenos įgūdžiai,
      todėl perkėlus įgūdį atgal jo taškai iš sumos dingsta savaime.
    ----------------------------------------------------------*/
    function suskaiciuotiXp() {
      var suma = 0;
      igudziai.forEach(function (igudis) {
        if (igudis.busena === "Atlikta") {
          suma += igudis.xp;
        }
      });
      return suma;
    }

    /*----------------------------------------------------------
      3 funkcija — įgūdžių kortelių atvaizdavimas.
      2d punktas: kortelės kuriamos tik JavaScript kalba.
    ----------------------------------------------------------*/
    function atvaizduotiKorteles() {
      BUSENOS.forEach(function (busena) {
        var stulpelis = document.getElementById("pz-stulpelis-" + busenosRaktas(busena));
        stulpelis.innerHTML = "";

        var kiekis = 0;

        igudziai.forEach(function (igudis) {
          if (igudis.busena !== busena) {
            return;
          }
          kiekis += 1;

          var kortele = document.createElement("article");
          kortele.className = "pz-kortele pz-kortele-" + busenosRaktas(busena);

          var virsus = document.createElement("div");
          virsus.className = "pz-kortele-virsus";

          var pavadinimas = document.createElement("h4");
          pavadinimas.className = "pz-kortele-pavadinimas";
          pavadinimas.textContent = igudis.pavadinimas;

          var xpZenklas = document.createElement("span");
          xpZenklas.className = "pz-kortele-xp";
          xpZenklas.textContent = igudis.xp + " XP";

          virsus.appendChild(pavadinimas);
          virsus.appendChild(xpZenklas);

          /* 3a — būsenos keitimas į bet kurią iš trijų */
          var pasirinkimas = document.createElement("select");
          pasirinkimas.className = "pz-pasirinkimas";
          pasirinkimas.setAttribute("aria-label", "Įgūdžio „" + igudis.pavadinimas + "“ būsena");

          BUSENOS.forEach(function (variantas) {
            var punktas = document.createElement("option");
            punktas.value = variantas;
            punktas.textContent = variantas;
            if (variantas === igudis.busena) {
              punktas.selected = true;
            }
            pasirinkimas.appendChild(punktas);
          });

          /* 3b — kortelė perkeliama be puslapio perkrovimo */
          pasirinkimas.addEventListener("change", function () {
            igudis.busena = pasirinkimas.value;
            issaugotiBusenas();
            perpiesti();
          });

          kortele.appendChild(virsus);
          kortele.appendChild(pasirinkimas);
          stulpelis.appendChild(kortele);
        });

        if (kiekis === 0) {
          var tuscia = document.createElement("p");
          tuscia.className = "pz-tuscia";
          tuscia.textContent = "Šioje būsenoje įgūdžių nėra.";
          stulpelis.appendChild(tuscia);
        }

        document.getElementById("pz-sk-" + busenosRaktas(busena)).textContent = kiekis;
      });
    }

    /*----------------------------------------------------------
      4 funkcija — XP, lygis, rangas ir progreso juosta
    ----------------------------------------------------------*/
    function atnaujintiPazanga(xp, lygioInfo) {
      document.getElementById("pz-xp").textContent = xp;
      document.getElementById("pz-lygis").textContent = lygioInfo.lygis;
      document.getElementById("pz-rangas").textContent = lygioInfo.rangas;

      var juosta = document.getElementById("pz-juosta");
      var tekstas = document.getElementById("pz-juostos-tekstas");

      if (lygioInfo.lygis === 4) {
        /* 5d — pasiekus aukščiausią lygį rodomas maksimalus progresas */
        juosta.style.width = "100%";
        tekstas.textContent = "Pasiektas aukščiausias lygis — " + xp + " XP.";
      } else {
        /* 5b — progresas nuo einamojo lygio pradžios iki kito lygio ribos */
        var ilgis = lygioInfo.iki - lygioInfo.nuo;
        var nueita = xp - lygioInfo.nuo;
        var procentai = Math.round((nueita / ilgis) * 100);
        juosta.style.width = procentai + "%";
        tekstas.textContent = "Iki " + (lygioInfo.lygis + 1) + " lygio liko " +
          (lygioInfo.iki - xp) + " XP (" + procentai + " % nuo " +
          lygioInfo.nuo + " iki " + lygioInfo.iki + " XP).";
      }
    }

    /*----------------------------------------------------------
      5 funkcija — įgūdžių statistika
    ----------------------------------------------------------*/
    function atnaujintiStatistika(atlikta) {
      var viso = igudziai.length;
      var procentai = viso === 0 ? 0 : Math.round((atlikta / viso) * 100);

      document.getElementById("pz-viso").textContent = viso;
      document.getElementById("pz-atlikta").textContent = atlikta;
      document.getElementById("pz-proc").textContent = procentai + "%";
    }

    /*----------------------------------------------------------
      6 funkcija — vartotojo ikonėlė pagal lygį (7d punktas).
      Naudojami sąlyginiai operatoriai if / else; sumažėjus lygiui
      automatiškai grąžinama žemesnio lygio ikonėlė.
    ----------------------------------------------------------*/
    function atnaujintiAvatara(lygis) {
      var avataras = document.getElementById("pz-avataras");
      var kelias;

      if (lygis === 1) {
        kelias = "assets/img/avataras-1.svg";
      } else if (lygis === 2) {
        kelias = "assets/img/avataras-2.svg";
      } else if (lygis === 3) {
        kelias = "assets/img/avataras-3.svg";
      } else {
        kelias = "assets/img/avataras-4.svg";
      }

      if (avataras.getAttribute("src") !== kelias) {
        avataras.setAttribute("src", kelias);
      }
    }

    /*----------------------------------------------------------
      7 funkcija — pasiekimų kortelės
    ----------------------------------------------------------*/
    function atvaizduotiPasiekimus(busena) {
      var vieta = document.getElementById("pz-pasiekimai");
      vieta.innerHTML = "";

      pasiekimai.forEach(function (pasiekimas) {
        var atrakintas = pasiekimas.salyga(busena);

        var stulpelis = document.createElement("div");
        stulpelis.className = "col-lg-4 col-md-6";

        var kortele = document.createElement("div");
        kortele.className = "pz-pasiekimas " +
          (atrakintas ? "pz-pasiekimas-atrakintas" : "pz-pasiekimas-uzrakintas");

        var zenklas = document.createElement("span");
        zenklas.className = "pz-pasiekimo-zenklas";
        var ikona = document.createElement("i");
        ikona.className = "bi " + (atrakintas ? pasiekimas.zenklas : "bi-lock");
        zenklas.appendChild(ikona);

        var tekstai = document.createElement("div");

        var pavadinimas = document.createElement("h4");
        pavadinimas.className = "pz-pasiekimo-pavadinimas";
        pavadinimas.textContent = pasiekimas.pavadinimas;

        var aprasymas = document.createElement("p");
        aprasymas.className = "pz-pasiekimo-aprasymas";
        aprasymas.textContent = pasiekimas.aprasymas;

        var busenosZyme = document.createElement("span");
        busenosZyme.className = "pz-pasiekimo-busena";
        busenosZyme.textContent = atrakintas ? "Atrakinta" : "Neatrakinta";

        tekstai.appendChild(pavadinimas);
        tekstai.appendChild(aprasymas);
        tekstai.appendChild(busenosZyme);

        kortele.appendChild(zenklas);
        kortele.appendChild(tekstai);
        stulpelis.appendChild(kortele);
        vieta.appendChild(stulpelis);
      });
    }

    /*----------------------------------------------------------
      8 ir 9 funkcijos — vietinė saugykla (papildoma užduotis)
    ----------------------------------------------------------*/
    function issaugotiBusenas() {
      try {
        var irasas = {};
        igudziai.forEach(function (igudis) {
          irasas[igudis.id] = igudis.busena;
        });
        localStorage.setItem(SAUGYKLOS_RAKTAS, JSON.stringify(irasas));
      } catch (klaida) {
        /* Jei saugykla neprieinama, modulis vis tiek veikia */
        console.warn("Nepavyko išsaugoti būsenų:", klaida);
      }
    }

    function atkurtiBusenas() {
      try {
        var tekstas = localStorage.getItem(SAUGYKLOS_RAKTAS);
        if (!tekstas) {
          return;
        }
        var irasas = JSON.parse(tekstas);
        igudziai.forEach(function (igudis) {
          if (BUSENOS.indexOf(irasas[igudis.id]) !== -1) {
            igudis.busena = irasas[igudis.id];
          }
        });
      } catch (klaida) {
        console.warn("Nepavyko atkurti būsenų:", klaida);
      }
    }

    /*----------------------------------------------------------
      10 funkcija — viso modulio perskaičiavimas
    ----------------------------------------------------------*/
    function perpiesti() {
      var xp = suskaiciuotiXp();
      var lygioInfo = nustatytiLygi(xp);

      var atlikta = igudziai.filter(function (igudis) {
        return igudis.busena === "Atlikta";
      }).length;

      atvaizduotiKorteles();
      atnaujintiPazanga(xp, lygioInfo);
      atnaujintiStatistika(atlikta);
      atnaujintiAvatara(lygioInfo.lygis);
      atvaizduotiPasiekimus({ atlikta: atlikta, lygis: lygioInfo.lygis, xp: xp });
    }

    /* Paleidimas: jei saugykloje yra įrašas — atkuriamas, kitaip
       naudojama pradinė masyve aprašyta būsena */
    atkurtiBusenas();
    perpiesti();
  });

})();
