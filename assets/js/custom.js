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
