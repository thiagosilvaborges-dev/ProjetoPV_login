(() => {
  // --- CONFIGURAÇÕES ---
  const GOOGLE_SHEET_UNIDADES_URL =
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vQSmybR1Wxmkdne8ZW7pMhh8UK3ZfWyXcUngpvaXDf2jFBpOxK7Vte-DLVoMpwAG7ikVq8yC9nXWxB7/pub?gid=81511674&single=true&output=csv";
  const GOOGLE_SHEET_FLUXO_URL =
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vQSmybR1Wxmkdne8ZW7pMhh8UK3ZfWyXcUngpvaXDf2jFBpOxK7Vte-DLVoMpwAG7ikVq8yC9nXWxB7/pub?gid=1481730930&single=true&output=csv";
  const GOOGLE_SHEET_IMAGENS_URL =
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vQSmybR1Wxmkdne8ZW7pMhh8UK3ZfWyXcUngpvaXDf2jFBpOxK7Vte-DLVoMpwAG7ikVq8yC9nXWxB7/pub?gid=1653966469&single=true&output=csv";
  const GOOGLE_SHEET_LOGO_URL =
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vQSmybR1Wxmkdne8ZW7pMhh8UK3ZfWyXcUngpvaXDf2jFBpOxK7Vte-DLVoMpwAG7ikVq8yC9nXWxB7/pub?gid=1748791399&single=true&output=csv";

  const PROPOSTA_DEBOUNCE_TIME = 4000;
  const DEFAULT_LOGO_FALLBACK =
    "https://placehold.co/150x45/E0E0E0/333333?text=Logo+N/D";

  // --- REFERÊNCIAS DO DOM ---
  const homeView = document.getElementById("home-view");
  const appView = document.getElementById("app-view");
  const empreendimentosVerticaisContainer = document.getElementById(
    "empreendimentos-verticais"
  );
  const empreendimentosHorizontaisContainer = document.getElementById(
    "empreendimentos-horizontais"
  );

  const empreendimentoDisplay = document.getElementById(
    "empreendimentoDisplay"
  );
  const unidadeSelect = document.getElementById("unidadeSelect");

  const horizontalHideFields = document.querySelectorAll(
    "[data-horizontal-hide]"
  );

  const vagaGaragemInput = document.getElementById("vagaGaragemInput");
  const escaninhoInput = document.getElementById("escaninhoInput");
  const areaEscInput = document.getElementById("areaEscInput");
  const areaUnidadeInput = document.getElementById("areaUnidade");
  const valorTabelaEl = document.getElementById("valorTabela");
  const dadosTabelaContainer = document.getElementById("dados-tabela");
  const dadosPropostaContainer = document.getElementById("dados-proposta");
  const valorPropostaEl = document.getElementById("valorProposta");
  const valorPropostaCampo = document.getElementById("valor-proposta-campo");

  const dataHojeEl = document.getElementById("dataHoje");
  const addSerieBtn = document.getElementById("add-serie-btn");
  const valorAVistaBtn = document.getElementById("valorAVistaBtn");
  const exportarFluxosBtn = document.getElementById("exportarFluxosBtn");
  const exportarPDFBtn = document.getElementById("exportarPDFBtn");
  const diaPagamentoSelect = document.getElementById("diaPagamentoSelect");
  const primeiraParcelaDataEl = document.getElementById("primeiraParcelaData");
  const mesEntregaDisplay = document.getElementById("mesEntregaDisplay");
  const mesesAteEntregaDisplay = document.getElementById(
    "mesesAteEntregaDisplay"
  );
  const taxaVPLInput = document.getElementById("taxa-vpl-input");
  const returnHomeBtn = document.getElementById("returnHomeBtn");

  const exportarPropostaBtn = document.getElementById("exportarPropostaBtn");
  const importarPropostaTriggerBtn = document.getElementById(
    "importarPropostaTriggerBtn"
  );
  const importarPropostaInput = document.getElementById(
    "importarPropostaInput"
  );

  const homeLogoEl = document.getElementById("home-logo");
  const appLogoEl = document.getElementById("app-logo");

  const condicaoPadraoSelectContainer = document.getElementById(
    "condicao-padrao-selector-container"
  );
  const condicaoPadraoSelect = document.getElementById("condicaoPadraoSelect");
  const priceAlertEl = document.getElementById("price-alert");

  const vgvControls = document.getElementById("vgv-controls");
  const m2DesejadoInput = document.getElementById("m2-desejado-input");
  const areaTotalVGVDisplay = document.getElementById("area-total-vgv-display");
  const vgvDesejadoDisplay = document.getElementById("vgv-desejado-display");

  const dadosTabelaHeader = document.getElementById("dados-tabela-header");
  const dadosPropostaHeader = document.getElementById("dados-proposta-header");

  const aplicarDescontoBtn = document.getElementById("aplicarDescontoBtn");
  const modalDesconto = document.getElementById("modal-desconto");
  const btnCancelarDesconto = document.getElementById("btn-cancelar-desconto");
  const btnConfirmarDesconto = document.getElementById(
    "btn-confirmar-desconto"
  );
  const inputDescontoPerc = document.getElementById("input-desconto-perc");
  const selectDescontoSerie = document.getElementById("select-desconto-serie");

  const clienteInput = document.getElementById("clienteInput");
  const corretorInput = document.getElementById("corretorInput");
  const gerenteInput = document.getElementById("gerenteInput");
  const imobiliariaInput = document.getElementById("imobiliariaInput");

  const alertaSomaNominal = document.getElementById("alerta-soma-nominal");

  // --- ESTADO DA APLICAÇÃO ---
  let unidadesDB = [];
  let fluxoDB = [];
  let imagensDB = [];
  let empreendimentoSelecionadoNome = null;
  let unidadeSelecionada = null;
  let valorTabelaAtual = 0;
  let areaTotalAtual = 0;
  let vgvDesejado = 0;
  let serieAdicionalCounter = 0;
  let refDate;
  let cumulativeChartInstance = null;
  let logoUrl = DEFAULT_LOGO_FALLBACK;

  let empreendimentosVerticais = [];
  let empreendimentosHorizontais = [];
  let empreendimentosTipoMap = {};
  let tipoEmpreendimentoAtual = null;
  let m2DesejadoOriginal = 0;

  // --- FUNÇÕES UTILITÁRIAS ---
  const formatadorBRL = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  const debounce = (fn, wait) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  };

  const debouncedHandlePropostaChange = debounce(() => {
    handlePropostaChange();
  }, PROPOSTA_DEBOUNCE_TIME);

  function showAlertMessage(message) {
    document.getElementById("custom-alert-message").textContent = message;
    document.getElementById("custom-alert").style.display = "block";
  }

  function parseValue(value) {
    if (typeof value !== "string") value = String(value);
    if (!value) return 0;

    let cleanValue = value.replace(/[^\d,.]/g, "");

    if (cleanValue.lastIndexOf(",") > cleanValue.lastIndexOf(".")) {
      cleanValue = cleanValue.replace(/\./g, "").replace(",", ".");
    } else {
      cleanValue = cleanValue.replace(/,/g, "");
    }

    return parseFloat(cleanValue) || 0;
  }

  function formatCurrencyInput(input) {
    let value = input.value.replace(/\D/g, "");
    if (value === "") {
      input.value = "";
      return;
    }

    value = (parseInt(value, 10) / 100).toFixed(2).replace(".", ",");

    input.value = value.replace(/(\d)(?=(\d{3})+(?!\d)+,)/g, "$1.");
  }

  function formatPercentInput(input) {
    let value = input.value.replace(/[^\d,]/g, "");
    if (value === "") {
      input.value = "";
      return;
    }

    const parts = value.split(",");
    if (parts.length > 2) {
      value = parts[0] + "," + parts.slice(1).join("");
    }

    input.value = value + "%";
  }

  function formatM2Input(input) {
    let value = input.value.replace(/\D/g, "");
    if (value === "") {
      input.value = "";
      return;
    }

    value = (parseInt(value, 10) / 100).toFixed(2).replace(".", ",");

    input.value = value.replace(/(\d)(?=(\d{3})+(?!\d)+,)/g, "$1.");
  }

  function getTaxaVPL() {
    if (!taxaVPLInput) return 0.008;

    let value = taxaVPLInput.value.replace("%", "");
    const percentual = parseValue(value);
    return percentual / 100;
  }

  // --- FUNÇÕES FINANCEIRAS (PRICE/PGTO) ---
  function calculatePMT(rate, nper, pv) {
    if (nper <= 0 || pv <= 0) return 0;
    if (rate === 0) return pv / nper;
    const pmt = pv * (rate / (1 - Math.pow(1 + rate, -nper)));
    return pmt;
  }

  function getPeriodicRate(monthlyRateDecimal, periodicity) {
    if (periodicity === 0) return 0;
    if (periodicity === 1) return monthlyRateDecimal;
    return Math.pow(1 + monthlyRateDecimal, periodicity) - 1;
  }

  // --- FUNÇÕES DE DATA E FLUXO ---

  function getDateFromMonthOffset(mesOffset) {
    const day = parseInt(diaPagamentoSelect.value);
    const date = new Date();
    date.setHours(0, 0, 0, 0);

    date.setDate(day);

    date.setMonth(date.getMonth() + mesOffset - 1);

    if (date.getDate() !== day && day > 28) {
      date.setDate(0);
    }

    return date;
  }

  function getPaymentDate(mesOffset) {
    return getDateFromMonthOffset(mesOffset).toLocaleDateString("pt-BR");
  }

  function getDateFromInput(dateString) {
    if (!dateString) return null;
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  function getMonthOffsetFromDate(date) {
    if (!date || !refDate) return 1;

    const baseYear = refDate.getFullYear();
    const baseMonth = refDate.getMonth();
    const targetYear = date.getFullYear();
    const targetMonth = date.getMonth();

    const offset = (targetYear - baseYear) * 12 + (targetMonth - baseMonth) + 1;
    return Math.max(1, offset);
  }

  function getPaymentDateISO(mesOffset) {
    const date = getDateFromMonthOffset(mesOffset);
    return date.toISOString().substring(0, 10);
  }

  function updateRefDate() {
    refDate = getDateFromMonthOffset(1);
    primeiraParcelaDataEl.textContent = refDate.toLocaleDateString("pt-BR");
  }

  const MESES_PTBR = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

  function parseMesEntregaOffset() {
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");
    if (isHorizontal || !refDate) {
      mesesAteEntregaDisplay.textContent = "-";
      return Infinity;
    }

    const mesEntregaText = mesEntregaDisplay.textContent;
    if (!mesEntregaText || mesEntregaText === "-") {
      mesesAteEntregaDisplay.textContent = "-";
      return Infinity;
    }

    const parts = mesEntregaText
      .replace(/[-\/.]/g, " ")
      .split(/\s+/)
      .filter(Boolean);

    let mesIndex;
    let anoCompleto;

    if (
      parts.length === 3 &&
      !isNaN(parseInt(parts[0])) &&
      !isNaN(parseInt(parts[1])) &&
      !isNaN(parseInt(parts[2])) &&
      parts[2].length === 4
    ) {
      mesIndex = parseInt(parts[1]) - 1;
      anoCompleto = parseInt(parts[2]);
    } else if (
      parts.length === 2 &&
      !isNaN(parseInt(parts[0])) &&
      !isNaN(parseInt(parts[1]))
    ) {
      if (parts[1].length === 4) {
        mesIndex = parseInt(parts[0]) - 1;
        anoCompleto = parseInt(parts[1]);
      }
    } else if (parts.length >= 2) {
      const mesStr = parts[0].toLowerCase().substring(0, 3);
      const mesesMap = {
        jan: 0,
        fev: 1,
        mar: 2,
        abr: 3,
        mai: 4,
        jun: 5,
        jul: 6,
        ago: 7,
        set: 8,
        out: 9,
        nov: 10,
        dez: 11,
      };
      mesIndex = mesesMap[mesStr];

      let anoStr = parts[1];
      let anoCandidate = parseInt(anoStr);

      if (isNaN(mesIndex) || isNaN(anoCandidate)) {
        mesesAteEntregaDisplay.textContent = "-";
        return Infinity;
      }

      if (anoStr.length === 2) {
        anoCompleto = 2000 + anoCandidate;
      } else {
        anoCompleto = anoCandidate;
      }
    } else {
      mesesAteEntregaDisplay.textContent = "-";
      return Infinity;
    }

    if (
      mesIndex === undefined ||
      isNaN(anoCompleto) ||
      mesIndex < 0 ||
      mesIndex > 11
    ) {
      mesesAteEntregaDisplay.textContent = "-";
      return Infinity;
    }

    const entregaDate = new Date(anoCompleto, mesIndex, 1);
    const refDateBase = new Date(refDate.getFullYear(), refDate.getMonth(), 1);

    let diffMonths =
      (entregaDate.getFullYear() - refDateBase.getFullYear()) * 12;
    diffMonths += entregaDate.getMonth() - refDateBase.getMonth();

    const mesEntregaOffset = Math.max(1, diffMonths + 1);
    mesesAteEntregaDisplay.textContent = diffMonths < 0 ? 0 : diffMonths;

    return mesEntregaOffset;
  }

  // --- LÓGICA DE CARREGAMENTO DE DADOS ---
  function updateDate() {
    const today = new Date();
    const options = { year: "numeric", month: "long", day: "numeric" };
    dataHojeEl.textContent = today.toLocaleDateString("pt-BR", options);
  }

  function returnToHome() {
    clearUnitData();
    empreendimentoSelecionadoNome = null;
    tipoEmpreendimentoAtual = null;
    m2DesejadoOriginal = 0;
    appView.style.display = "none";
    homeView.style.display = "block";
    popularEmpreendimentosHome();
  }

  function clearUnitData() {
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");

    unidadeSelecionada = null;
    vagaGaragemInput.value = "";
    escaninhoInput.value = "";
    areaEscInput.value = "0,00";
    areaUnidadeInput.value = "0,00";
    valorTabelaAtual = 0;
    areaTotalAtual = 0;
    vgvDesejado = 0;
    m2DesejadoOriginal = 0;

    valorTabelaEl.textContent = formatadorBRL.format(0);
    mesEntregaDisplay.textContent = "-";
    mesesAteEntregaDisplay.textContent = "-";
    dadosTabelaContainer.innerHTML = "";
    dadosPropostaContainer.innerHTML = "";
    clienteInput.value = "";
    corretorInput.value = "";
    gerenteInput.value = "";
    imobiliariaInput.value = "";

    condicaoPadraoSelect.innerHTML = "";
    condicaoPadraoSelectContainer.style.display = "none";
    if (priceAlertEl) priceAlertEl.style.display = "none";
    if (vgvControls) vgvControls.style.display = "none";

    // CORREÇÃO: Respeita o isHorizontal no reset
    if (valorPropostaCampo)
      valorPropostaCampo.style.display = isHorizontal ? "none" : "flex";

    if (alertaSomaNominal) alertaSomaNominal.style.display = "none";

    resetTableHeaders(isHorizontal);
    handlePropostaChange();
  }

  async function fetchCSV(url, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          if (attempt === maxRetries) {
            throw new Error(
              `Erro na rede após ${maxRetries} tentativas: ${response.statusText}`
            );
          }
          throw new Error(
            `Tentativa ${attempt} falhou: ${response.statusText}`
          );
        }

        const csvText = await response.text();

        const lines = csvText
          .split(/\r?\n/)
          .filter((line) => line.trim() !== "");
        if (lines.length === 0) return { headers: [], data: [] };

        const rawHeaders = lines[0]
          .match(/(".*?"|[^",\r\n]+)(?=\s*,|\s*$)/g)
          .map((h) => h.trim().replace(/"/g, ""));
        let headers = rawHeaders.map((h) =>
          h
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_|_$/g, "")
        );

        const data = [];
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].match(/(".*?"|[^",\r\n]+)(?=\s*,|\s*$)/g);
          if (!values || values.length < headers.length) continue;

          const obj = {};
          headers.forEach((header, index) => {
            obj[header] = values[index]
              ? values[index].trim().replace(/^"|"$/g, "")
              : "";
          });
          data.push(obj);
        }
        return { headers, data };
      } catch (error) {
        if (attempt === maxRetries) {
          console.error("Falha fatal ao carregar dados do CSV:", error.message);
          return { headers: [], data: [] };
        }
        const delay = Math.pow(2, attempt) * 100;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  function updateLogoImages() {
    if (homeLogoEl) homeLogoEl.src = logoUrl;
    if (appLogoEl) appLogoEl.src = logoUrl;
  }

  async function fetchAllData() {
    const [unidadesResult, fluxoResult, imagensResult, logoResult] =
      await Promise.all([
        fetchCSV(GOOGLE_SHEET_UNIDADES_URL),
        fetchCSV(GOOGLE_SHEET_FLUXO_URL),
        fetchCSV(GOOGLE_SHEET_IMAGENS_URL),
        fetchCSV(GOOGLE_SHEET_LOGO_URL),
      ]);

    if (logoResult.data.length > 0 && logoResult.headers.length >= 2) {
      const logoObj = logoResult.data[0];
      const logoHeader = logoResult.headers[1];
      const fetchedLogoUrl = logoObj[logoHeader];

      if (fetchedLogoUrl && fetchedLogoUrl.startsWith("http")) {
        logoUrl = fetchedLogoUrl;
      }
    }
    updateLogoImages();

    if (unidadesResult.data.length > 0) {
      const tipoEmpreendimentoHeader =
        unidadesResult.headers.length > 9
          ? unidadesResult.headers[9]
          : "tipo_de_empreendimento_fallback";

      unidadesDB = unidadesResult.data
        .map((obj) => {
          const headers = unidadesResult.headers;
          obj.empreendimento = obj[headers[0]] || "";
          obj.unidade = obj[headers[1]] || "";
          obj.valor_de_tabela = obj[headers[6]] || "";
          obj.status_da_unidade = obj[headers[7]] || "";
          obj.mes_de_entrega = obj[headers[8]] || "";
          obj.tipo_de_empreendimento = obj[tipoEmpreendimentoHeader]
            ? obj[tipoEmpreendimentoHeader].trim()
            : "Vertical";
          return obj;
        })
        .filter((u) => u.unidade && u.empreendimento);
    } else {
      unidadesDB = [];
    }

    if (fluxoResult.data.length > 0) {
      const fluxoHeaders = fluxoResult.headers;
      const conditionHeaderName =
        fluxoHeaders.length > 7 ? fluxoHeaders[7] : null;

      fluxoDB = fluxoResult.data
        .map((obj) => {
          const headers = fluxoResult.headers;
          return {
            empreendimento: obj[headers[0]] || "",
            nome: obj[headers[1]] || "",
            percentual: parseValue(obj[headers[2]]) || 0,
            parcelas: parseInt(obj[headers[3]]) || 0,
            periodicidade: parseInt(obj[headers[4]]) || 1,
            mesInicio: parseInt(obj[headers[5]]) || 1,
            nome_da_condicao:
              conditionHeaderName && obj[conditionHeaderName]
                ? obj[conditionHeaderName].trim()
                : "Padrão",
            id: obj[headers[1]]
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^a-z0-9]+/g, "_")
              .replace(/^_|_$/g, ""),
          };
        })
        .filter((f) => f.empreendimento && f.nome);
    } else {
      fluxoDB = [];
    }

    if (imagensResult.data.length > 0) {
      imagensDB = imagensResult.data
        .map((obj) => {
          const headers = imagensResult.headers;
          return {
            empreendimento: obj[headers[0]] || "",
            imagemUrl: obj[headers[1]] || "",
          };
        })
        .filter((i) => i.empreendimento && i.imagemUrl);
    } else {
      imagensDB = [];
    }

    empreendimentosTipoMap = {};
    empreendimentosVerticais = [];
    empreendimentosHorizontais = [];

    unidadesDB.forEach((u) => {
      if (u.empreendimento && !empreendimentosTipoMap[u.empreendimento]) {
        const tipo = u.tipo_de_empreendimento || "Vertical";
        empreendimentosTipoMap[u.empreendimento] = tipo.trim();
      }
    });

    for (const nome in empreendimentosTipoMap) {
      const tipo = empreendimentosTipoMap[nome].toLowerCase();
      if (tipo.includes("vertical")) {
        empreendimentosVerticais.push(nome);
      } else if (tipo.includes("horizontal")) {
        empreendimentosHorizontais.push(nome);
      }
    }

    empreendimentosVerticais.sort((a, b) => a.localeCompare(b));
    empreendimentosHorizontais.sort((a, b) => a.localeCompare(b));

    popularEmpreendimentosHome();
  }

  function renderEmpreendimentoCard(empreendimento, container) {
    const imagemData = imagensDB.find(
      (i) => i.empreendimento === empreendimento
    );
    const imageUrl = imagemData
      ? imagemData.imagemUrl
      : "https://placehold.co/300x180/E0E0E0/333333?text=Imagem+N/D";

    const card = document.createElement("div");
    card.className = "empreendimento-card";
    card.dataset.empreendimento = empreendimento;

    card.innerHTML = `
                <img src="${imageUrl}" alt="Imagem do Empreendimento ${empreendimento}" onerror="this.onerror=null;this.src='https://placehold.co/300x180/E0E0E0/333333?text=Imagem+N/D'">
                <h3>${empreendimento}</h3>
            `;

    card.addEventListener("click", () =>
      selectEmpreendimentoHome(empreendimento)
    );
    container.appendChild(card);
  }

  function popularEmpreendimentosHome() {
    empreendimentosVerticaisContainer.innerHTML = "";
    empreendimentosHorizontaisContainer.innerHTML = "";

    if (
      empreendimentosVerticais.length === 0 &&
      empreendimentosHorizontais.length === 0
    ) {
      const msg =
        '<p class="loading-home" style="color: var(--primary-red);">Nenhum empreendimento encontrado ou dados de unidade indisponíveis.</p>';
      empreendimentosVerticaisContainer.innerHTML = msg;
      return;
    }

    if (empreendimentosVerticais.length > 0) {
      empreendimentosVerticais.forEach((empreendimento) => {
        renderEmpreendimentoCard(
          empreendimento,
          empreendimentosVerticaisContainer
        );
      });
    } else {
      empreendimentosVerticaisContainer.innerHTML =
        '<p style="color: #666; margin-left: 10px;">Nenhum empreendimento Vertical disponível.</p>';
    }

    if (empreendimentosHorizontais.length > 0) {
      empreendimentosHorizontais.forEach((empreendimento) => {
        renderEmpreendimentoCard(
          empreendimento,
          empreendimentosHorizontaisContainer
        );
      });
    } else {
      empreendimentosHorizontaisContainer.innerHTML =
        '<p style="color: #666; margin-left: 10px;">Nenhum empreendimento Horizontal disponível.</p>';
    }
  }

  function selectEmpreendimentoHome(empreendimento) {
    empreendimentoSelecionadoNome = empreendimento;
    const tipo = empreendimentosTipoMap[empreendimento] || "Vertical";
    tipoEmpreendimentoAtual = tipo.toLowerCase().trim();

    homeView.style.display = "none";
    appView.style.display = "block";

    empreendimentoDisplay.textContent = empreendimento;
    inicializarAppView();
  }

  function toggleHorizontalFields(isHorizontal) {
    horizontalHideFields.forEach((field) => {
      field.style.display = isHorizontal ? "none" : "flex";
    });
  }

  function resetTableHeaders(isHorizontal) {
    if (dadosTabelaHeader) {
      if (isHorizontal) {
        dadosTabelaHeader.innerHTML = `
                        <th style="width: 15%;">Série</th>
                        <th>Nº Parcelas</th>
                        <th>Periodicidade</th>
                        <th>Data de Início</th>
                        <th>Data Fim</th>
                        <th>Valor da Parcela (R$)</th>
                        <th style="width: 7%;">%</th>
                    `;
      } else {
        dadosTabelaHeader.innerHTML = `
                        <th style="width: 15%;">Série</th>
                        <th>Nº Parcelas</th>
                        <th>Periodicidade</th>
                        <th>Data de Início</th>
                        <th>Data Fim</th>
                        <th>Valor da Parcela (R$)</th>
                        <th>Valor Total da Série</th>
                        <th style="width: 7%;">%</th>
                    `;
      }
    }

    if (dadosPropostaHeader) {
      dadosPropostaContainer.classList.remove("horizontal-proposta");

      if (isHorizontal) {
        dadosPropostaContainer.classList.add("horizontal-proposta");
        dadosPropostaHeader.innerHTML = `
                        <th style="width: 15%;">Série</th>
                        <th>Nº Parcelas</th>
                        <th>% Desejado</th>
                        <th>Periodicidade</th>
                        <th>Data de Início</th>
                        <th>Data Fim</th>
                        <th>Valor da Parcela (R$)</th>
                        <th class="remove-col">Remover</th>
                    `;
      } else {
        dadosPropostaHeader.innerHTML = `
                        <th style="width: 15%;">Série</th>
                        <th>Nº Parcelas</th>
                        <th>Periodicidade</th>
                        <th>Data de Início</th>
                        <th>Data Fim</th>
                        <th>Valor da Parcela (R$)</th>
                        <th>Valor Total da Série</th>
                        <th style="width: 7%;">%</th>
                        <th class="remove-col">Remover</th>
                    `;
      }
    }
  }

  function inicializarAppView() {
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");

    toggleHorizontalFields(isHorizontal);
    if (priceAlertEl)
      priceAlertEl.style.display = isHorizontal ? "list-item" : "none";
    if (vgvControls) vgvControls.style.display = isHorizontal ? "grid" : "none";

    // Oculta "Valor da Proposta" na seção 3 especificamente para horizontais
    if (valorPropostaCampo)
      valorPropostaCampo.style.display = isHorizontal ? "none" : "flex";

    if (alertaSomaNominal) alertaSomaNominal.style.display = "none";

    updateRefDate();

    const empreendimentoNome = empreendimentoSelecionadoNome;

    unidadeSelect.innerHTML = "";
    clearUnitData();

    if (isHorizontal) {
      taxaVPLInput.value = "0,69%";
    } else {
      taxaVPLInput.value = "0,80%";
    }

    clienteInput.value = "";
    corretorInput.value = "";
    gerenteInput.value = "";
    imobiliariaInput.value = "";

    const unidadesFiltradas = unidadesDB
      .filter(
        (u) =>
          u.empreendimento === empreendimentoNome &&
          u.status_da_unidade.toLowerCase().includes("disponível")
      )
      .sort((a, b) => a.unidade.localeCompare(b.unidade));

    unidadeSelect.innerHTML = '<option value="">Selecione a Unidade</option>';
    unidadesFiltradas.forEach((u) => {
      const valorFormatado = formatadorBRL.format(
        parseValue(u.valor_de_tabela)
      );
      const displayText = `${u.unidade} - ${valorFormatado}`;

      const option = document.createElement("option");
      option.value = u.unidade;
      option.textContent = displayText;
      unidadeSelect.appendChild(option);
    });
    unidadeSelect.disabled = unidadesFiltradas.length === 0;

    if (unidadesFiltradas.length > 0) {
      unidadeSelect.value = unidadesFiltradas[0].unidade;
    }

    const empreendimentoData = unidadesDB.find(
      (u) => u.empreendimento === empreendimentoNome
    );
    if (empreendimentoData && empreendimentoData.mes_de_entrega) {
      mesEntregaDisplay.textContent = empreendimentoData.mes_de_entrega;
    } else {
      mesEntregaDisplay.textContent = "-";
    }

    if (isHorizontal) {
      condicaoPadraoSelectContainer.style.display = "flex";
      const conditions = fluxoDB
        .filter((f) => f.empreendimento === empreendimentoNome)
        .map((f) => f.nome_da_condicao)
        .filter((value, index, self) => self.indexOf(value) === index)
        .sort((a, b) => a.localeCompare(b));

      condicaoPadraoSelect.innerHTML = conditions
        .map((c) => `<option value="${c}">${c}</option>`)
        .join("");

      condicaoPadraoSelect.removeEventListener("change", handleConditionChange);
      condicaoPadraoSelect.addEventListener("change", handleConditionChange);
    } else {
      condicaoPadraoSelectContainer.style.display = "none";
      condicaoPadraoSelect.removeEventListener("change", handleConditionChange);
    }

    resetTableHeaders(isHorizontal);
    selectUnit();
  }

  // Função wrapper para garantir que a troca de condição limpe as tabelas corretamente
  function handleConditionChange() {
    popularTabelas(false);
  }

  function selectUnit() {
    const unidadeNome = unidadeSelect.value;
    const empreendimentoNome = empreendimentoSelecionadoNome;

    unidadeSelecionada = unidadesDB.find(
      (u) =>
        u.unidade === unidadeNome && u.empreendimento === empreendimentoNome
    );

    if (!unidadeSelecionada || !unidadeNome) {
      clearUnitData();
      return;
    }

    if (vagaGaragemInput)
      vagaGaragemInput.value = unidadeSelecionada.vaga_de_garagem || "";
    if (escaninhoInput)
      escaninhoInput.value = unidadeSelecionada.escaninho || "";
    if (areaEscInput)
      areaEscInput.value = (
        unidadeSelecionada.area_escaninho
          ? String(unidadeSelecionada.area_escaninho)
          : "0,00"
      ).replace(".", ",");

    areaTotalAtual = parseValue(unidadeSelecionada.area_total);
    areaUnidadeInput.value = (
      unidadeSelecionada.area_total
        ? String(unidadeSelecionada.area_total)
        : "0,00"
    ).replace(".", ",");

    valorTabelaAtual = parseValue(unidadeSelecionada.valor_de_tabela);
    valorTabelaEl.textContent = formatadorBRL.format(valorTabelaAtual);

    if (mesEntregaDisplay) {
      mesEntregaDisplay.textContent = unidadeSelecionada.mes_de_entrega || "-";
    }

    if (areaTotalAtual > 0) {
      m2DesejadoOriginal = valorTabelaAtual / areaTotalAtual;
    } else {
      m2DesejadoOriginal = 0;
    }

    parseMesEntregaOffset();

    if (
      tipoEmpreendimentoAtual &&
      tipoEmpreendimentoAtual.includes("horizontal")
    ) {
      m2DesejadoInput.value = m2DesejadoOriginal.toFixed(2).replace(".", ",");
      formatM2Input(m2DesejadoInput);
      updateVGVControls();
    }

    popularTabelas();
  }

  function updateVGVControls() {
    if (!unidadeSelecionada || areaTotalAtual === 0) {
      vgvControls.style.display = "none";
      return;
    }

    vgvControls.style.display = "grid";
    areaTotalVGVDisplay.textContent = areaUnidadeInput.value;

    let m2DesejadoValor = parseValue(m2DesejadoInput.value);

    if (m2DesejadoValor === 0 || m2DesejadoInput.value.length === 0) {
      m2DesejadoValor = m2DesejadoOriginal;
      m2DesejadoInput.value = m2DesejadoValor.toFixed(2).replace(".", ",");
      formatM2Input(m2DesejadoInput);
    }

    vgvDesejado = m2DesejadoValor * areaTotalAtual;
    vgvDesejadoDisplay.textContent = formatadorBRL.format(vgvDesejado);

    if (dadosPropostaContainer.querySelector(".serie-pagamento")) {
      popularTabelas(true);
    }
  }

  function handleM2DesejadoChange() {
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");
    if (!isHorizontal || !unidadeSelecionada) return;
    formatM2Input(m2DesejadoInput);
    updateVGVControls();
  }

  function popularTabelas(forceUpdate = false) {
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");

    // Correção: Se forceUpdate for explicitamente false, limpamos Section 2 e Section 3.
    // Se for true (usado pelo VGV), apenas atualizamos valores sem limpar.
    if (forceUpdate === false) {
      dadosTabelaContainer.innerHTML = "";
      dadosPropostaContainer.innerHTML = "";
      serieAdicionalCounter = 0;
    }

    if (valorTabelaAtual === 0 || !empreendimentoSelecionadoNome) {
      return;
    }

    updateRefDate();

    const empreendimentoNome = empreendimentoSelecionadoNome;
    const selectedCondition = isHorizontal ? condicaoPadraoSelect.value : null;

    let seriesDoEmpreendimento = fluxoDB.filter(
      (serie) => serie.empreendimento === empreendimentoNome
    );

    if (isHorizontal && selectedCondition) {
      seriesDoEmpreendimento = seriesDoEmpreendimento.filter(
        (serie) => serie.nome_da_condicao === selectedCondition
      );
    }

    const monthlyRateDecimal = getTaxaVPL();

    seriesDoEmpreendimento.forEach((serie) => {
      const percentualDecimal = serie.percentual / 100;
      const baseValue = isHorizontal ? vgvDesejado : valorTabelaAtual;
      const nominalPV = baseValue * percentualDecimal;

      let valorParcela;
      const isPriceSeries =
        isHorizontal && serie.parcelas > 0 && serie.id !== "ato";

      if (isPriceSeries && serie.id !== "ato") {
        const periodicRate = getPeriodicRate(
          monthlyRateDecimal,
          serie.periodicidade
        );

        if (periodicRate > 0) {
          valorParcela = calculatePMT(periodicRate, serie.parcelas, nominalPV);
        } else {
          valorParcela = nominalPV / serie.parcelas;
        }
      } else {
        valorParcela = serie.parcelas > 0 ? nominalPV / serie.parcelas : 0;
      }

      // Popula a Tabela Padrão (Seção 2)
      if (forceUpdate === false) {
        const serieTabelaEl = createSerieElement(
          serie,
          valorParcela,
          false,
          nominalPV
        );
        dadosTabelaContainer.appendChild(serieTabelaEl);
        updateSerieDates(serieTabelaEl);
      }

      let seriePropostaEl = dadosPropostaContainer.querySelector(
        `[data-serie-id="${serie.id}"]`
      );

      if (forceUpdate === true && seriePropostaEl) {
        const idSuffix = `-proposta-${serie.id}`;
        const valorParcelaInput = document.getElementById(
          `valor-parcela${idSuffix}`
        );
        const totalEl = document.getElementById(`valor-total${idSuffix}`);

        const percentualInput = isHorizontal
          ? document.getElementById(
              `percentual-nominal-input-proposta-${serie.id}`
            )
          : null;

        if (isHorizontal && serie.id !== "financiamento") {
          let userNominalPV;
          if (percentualInput) {
            const userPercentual = parseValue(percentualInput.value) || 0;
            userNominalPV = vgvDesejado * (userPercentual / 100);
          } else {
            userNominalPV = nominalPV;
          }

          let novoPMT;
          const numParcelas =
            parseInt(document.getElementById(`parcelas${idSuffix}`).value) || 0;
          const periodicidade =
            parseInt(
              document.getElementById(`periodicidade${idSuffix}`).value
            ) || 1;

          if (isPriceSeries && serie.id !== "ato") {
            const periodicRate = getPeriodicRate(
              monthlyRateDecimal,
              periodicidade
            );
            if (periodicRate > 0) {
              novoPMT = calculatePMT(periodicRate, numParcelas, userNominalPV);
            } else {
              novoPMT = userNominalPV / numParcelas;
            }
          } else {
            novoPMT = numParcelas > 0 ? userNominalPV / numParcelas : 0;
          }

          seriePropostaEl.dataset.nominalPv = userNominalPV.toFixed(2);
          if (valorParcelaInput) {
            valorParcelaInput.value = novoPMT.toFixed(2).replace(".", ",");
            formatCurrencyInput(valorParcelaInput);
          }
          if (totalEl)
            totalEl.textContent = formatadorBRL.format(novoPMT * numParcelas);
        }
      } else if (!seriePropostaEl) {
        const defaultStartDateStr = getPaymentDateISO(serie.mesInicio);
        seriePropostaEl = createSerieElement(
          serie,
          valorParcela,
          true,
          nominalPV,
          false,
          defaultStartDateStr
        );
        dadosPropostaContainer.appendChild(seriePropostaEl);
        addPropostaListeners(seriePropostaEl);
      }

      if (forceUpdate === false || !seriePropostaEl) {
        updateSerieDates(seriePropostaEl);
      }
    });

    if (forceUpdate === true) {
      const existingAdditionalSeries = Array.from(
        dadosPropostaContainer.querySelectorAll(".serie-pagamento")
      ).filter(
        (el) =>
          el.dataset.serieId.startsWith("adicional_") ||
          el.dataset.serieId === "valor_a_vista"
      );
      existingAdditionalSeries.forEach((serieEl) => {
        recalculatePriceSeriesValue(serieEl);
        updateSerieDates(serieEl);
      });
    }

    handlePropostaChange();
  }

  function createSerieElement(
    serie,
    valorParcela,
    isProposta,
    nominalPV,
    isAdditional = false,
    defaultStartDateStr = null
  ) {
    const serieEl = document.createElement("tr");
    const seriesId = serie.id;
    const canRemove = isProposta;

    serieEl.className = "serie-pagamento";
    serieEl.dataset.serieId = seriesId;

    const idSuffix = isProposta ? `-proposta-${seriesId}` : `-${seriesId}`;
    const title = serie.nome;
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");
    const valorTotalSerieDisplay = valorParcela * serie.parcelas;
    const valorFormatado = formatadorBRL
      .format(valorParcela)
      .replace(/\s/g, "")
      .replace("R$", "");
    const isPriceSeries =
      isHorizontal &&
      seriesId !== "ato" &&
      seriesId !== "financiamento" &&
      !seriesId.startsWith("adicional_") &&
      seriesId !== "valor_a_vista";

    const valorParcelaHTML = isProposta
      ? `<input type="text" class="proposta-input" id="valor-parcela${idSuffix}" value="${valorFormatado}" ${
          isPriceSeries ? "readonly" : ""
        } style="${
          isPriceSeries
            ? "background-color: #f0f3f6; color: #666; cursor: default;"
            : ""
        }">`
      : `<p id="valor-parcela${idSuffix}">${formatadorBRL.format(
          valorParcela
        )}</p>`;

    const valorTotalHTML = `<p id="valor-total${idSuffix}">${formatadorBRL.format(
      valorTotalSerieDisplay
    )}</p>`;
    let dataInicioHTML;

    if (isProposta) {
      dataInicioHTML = `
                    <input type="date" class="proposta-input data-inicio-date" id="data-inicio-date${idSuffix}" 
                           value="${defaultStartDateStr}">
                    `;
    } else {
      dataInicioHTML = `<p id="data-inicio${idSuffix}"></p>`;
    }

    const cells = [];
    const celulaSerie = isProposta
      ? `<td><input type="text" class="serie-nome-proposta" value="${title}"></td>`
      : `<td><p>${title}</p></td>`;
    cells.push(celulaSerie);

    cells.push(
      `<td><input type="number" class="proposta-input" id="parcelas${idSuffix}" value="${
        serie.parcelas
      }" ${!isProposta ? "readonly" : ""}></td>`
    );

    if (isProposta && isHorizontal) {
      const isNominalPercentEditable =
        !seriesId.startsWith("adicional_") &&
        seriesId !== "valor_a_vista" &&
        seriesId !== "financiamento";
      if (isNominalPercentEditable) {
        const nominalPercent = serie.percentual.toFixed(2).replace(".", ",");
        cells.push(`
                        <td>
                            <input type="text" class="proposta-input percentual-input" 
                                id="percentual-nominal-input${idSuffix}" 
                                value="${nominalPercent}%">
                        </td>
                     `);
      } else {
        cells.push(`
                        <td>
                            <p id="percentual-nominal-display${idSuffix}">${serie.percentual
          .toFixed(2)
          .replace(".", ",")}%</p>
                        </td>
                     `);
      }
    }

    cells.push(`
                <td>
                    <select class="proposta-input" id="periodicidade${idSuffix}" ${
      !isProposta ? "disabled" : ""
    }>
                        <option value="1" ${
                          serie.periodicidade === 1 ? "selected" : ""
                        }>Mensal</option>
                        <option value="6" ${
                          serie.periodicidade === 6 ? "selected" : ""
                        }>Semestral</option>
                        <option value="12" ${
                          serie.periodicidade === 12 ? "selected" : ""
                        }>Anual</option>
                    </select>
                </td>
            `);

    cells.push(`<td>${dataInicioHTML}</td>`);
    cells.push(`
                <td id="data-fim-cell${idSuffix}">
                    ${
                      isProposta
                        ? `<div id="alerta-fluxo${idSuffix}" class="alerta-fluxo">
                        Data maior que a data de entrega do empreendimento, favor rever o fluxo.
                    </div>`
                        : ""
                    }
                    <p id="data-fim${idSuffix}"></p>
                    ${
                      !isProposta
                        ? `<input type="hidden" id="mesInicio${idSuffix}" value="${serie.mesInicio}">`
                        : ""
                    }
                </td>
            `);
    cells.push(`<td>${valorParcelaHTML}</td>`);

    const showValorTotal = !isHorizontal;
    if (showValorTotal) {
      cells.push(`<td>${valorTotalHTML}</td>`);
    }

    const isLastPercentColumn =
      (!isProposta && (isHorizontal || !isHorizontal)) ||
      (isProposta && !isHorizontal);

    if (isLastPercentColumn) {
      let finalPercentual =
        nominalPV > 0 && valorTabelaAtual > 0
          ? ((nominalPV / valorTabelaAtual) * 100).toFixed(2)
          : "0.00";
      if (isProposta) {
        const totalProposta = parseValue(valorPropostaEl.textContent);
        finalPercentual = (valorTotalSerieDisplay / totalProposta) * 100 || 0;
        finalPercentual = finalPercentual.toFixed(2);
      }
      if (!isHorizontal || !isProposta) {
        cells.push(
          `<td class="percentual" id="percentual-total${idSuffix}">${finalPercentual}%</td>`
        );
      }
    }

    if (isProposta) {
      cells.push(
        `<td class="remove-col">${
          canRemove
            ? `<button class="remove-serie-btn" title="Remover Série">X</button>`
            : ""
        }</td>`
      );
    }

    serieEl.dataset.nominalPv = nominalPV.toFixed(2);
    serieEl.innerHTML = cells.join("");

    return serieEl;
  }

  function recalculatePriceSeriesValue(serieEl) {
    if (
      !tipoEmpreendimentoAtual ||
      !tipoEmpreendimentoAtual.includes("horizontal")
    )
      return;

    const id = serieEl.dataset.serieId;
    const isPriceSeries =
      id !== "ato" &&
      id !== "financiamento" &&
      !id.startsWith("adicional_") &&
      id !== "valor_a_vista";
    const idSuffix = `-proposta-${id}`;
    const parcelasInput = document.getElementById(`parcelas${idSuffix}`);
    const periodicidadeSelect = document.getElementById(
      `periodicidade${idSuffix}`
    );
    const valorParcelaInput = document.getElementById(
      `valor-parcela${idSuffix}`
    );
    const totalEl = document.getElementById(`valor-total${idSuffix}`);
    const percentualInput = document.getElementById(
      `percentual-nominal-input${idSuffix}`
    );

    const numParcelas = parseInt(parcelasInput.value) || 0;
    const periodicidade = parseInt(periodicidadeSelect.value) || 1;
    const monthlyRateDecimal = getTaxaVPL();

    let userNominalPV = 0;
    if (percentualInput) {
      const userPercentual = parseValue(percentualInput.value) || 0;
      userNominalPV = vgvDesejado * (userPercentual / 100);
    } else {
      userNominalPV = parseFloat(serieEl.dataset.nominalPv) || 0;
    }

    if (numParcelas <= 0 || userNominalPV <= 0) {
      if (valorParcelaInput) {
        valorParcelaInput.value = "0,00";
        if (valorParcelaInput.readOnly === false)
          formatCurrencyInput(valorParcelaInput);
      }
      if (totalEl) totalEl.textContent = formatadorBRL.format(0);
      return;
    }

    let pmt;
    if (isPriceSeries) {
      const periodicRate = getPeriodicRate(monthlyRateDecimal, periodicidade);
      if (periodicRate > 0) {
        pmt = calculatePMT(periodicRate, numParcelas, userNominalPV);
      } else {
        pmt = userNominalPV / numParcelas;
      }
    } else {
      pmt = userNominalPV / numParcelas;
    }

    const novoValorTotalSerie = pmt * numParcelas;
    serieEl.dataset.nominalPv = userNominalPV.toFixed(2);
    if (valorParcelaInput) {
      valorParcelaInput.value = pmt.toFixed(2).replace(".", ",");
      formatCurrencyInput(valorParcelaInput);
    }
    if (totalEl)
      totalEl.textContent = formatadorBRL.format(novoValorTotalSerie);
  }

  function handlePropostaChange() {
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");

    // Validação de soma de percentuais (Intervalo 99,5% a 100,5%)
    if (isHorizontal) {
      let somaPercentual = 0;
      const percentualInputs =
        dadosPropostaContainer.querySelectorAll(".percentual-input");
      percentualInputs.forEach((input) => {
        somaPercentual += parseValue(input.value);
      });

      const percentualDisplays = dadosPropostaContainer.querySelectorAll(
        '[id^="percentual-nominal-display"]'
      );
      percentualDisplays.forEach((display) => {
        somaPercentual += parseValue(display.textContent);
      });

      if (alertaSomaNominal) {
        if (somaPercentual < 99.5 || somaPercentual > 100.5) {
          alertaSomaNominal.style.display = "block";
        } else {
          alertaSomaNominal.style.display = "none";
        }
      }
    }

    const total = calcularValorProposta();
    updateAllSerieTotals(total);
    updatePropostaPercentuais(total);
    updateValidadores();
  }

  function calcularValorProposta() {
    let totalProposta = 0;
    const seriesProposta =
      dadosPropostaContainer.querySelectorAll(".serie-pagamento");
    seriesProposta.forEach((serieEl) => {
      const id = serieEl.dataset.serieId;
      const parcelasInput = document.getElementById(`parcelas-proposta-${id}`);
      const valorInput = document.getElementById(
        `valor-parcela-proposta-${id}`
      );
      const numParcelas = parseInt(parcelasInput.value) || 0;
      const valorParcela = parseValue(valorInput.value) || 0;
      totalProposta += numParcelas * valorParcela;
    });
    valorPropostaEl.textContent = formatadorBRL.format(totalProposta);
    return totalProposta;
  }

  function updateAllSerieTotals(totalProposta) {
    const seriesProposta =
      dadosPropostaContainer.querySelectorAll(".serie-pagamento");
    seriesProposta.forEach((serieEl) => {
      const id = serieEl.dataset.serieId;
      const parcelasInput = document.getElementById(`parcelas-proposta-${id}`);
      const valorInput = document.getElementById(
        `valor-parcela-proposta-${id}`
      );
      const totalEl = document.getElementById(`valor-total-proposta-${id}`);

      if (parcelasInput && valorInput && totalEl) {
        const numParcelas = parseInt(parcelasInput.value) || 0;
        const valorParcela = parseValue(valorInput.value) || 0;
        const totalSerie = numParcelas * valorParcela;
        totalEl.textContent = formatadorBRL.format(totalSerie);
      }
    });
  }

  function updatePropostaPercentuais(totalProposta) {
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");
    if (isHorizontal) return;

    if (totalProposta === 0) {
      const percentualEls = document.querySelectorAll(
        '#dados-proposta [id^="percentual-total"]'
      );
      percentualEls.forEach((el) => (el.textContent = "0.00%"));
      return;
    }

    const seriesProposta =
      dadosPropostaContainer.querySelectorAll(".serie-pagamento");
    seriesProposta.forEach((serieEl) => {
      const id = serieEl.dataset.serieId;
      const percentualEl = document.getElementById(
        `percentual-total-proposta-${id}`
      );
      if (percentualEl) {
        const totalEl = document.getElementById(`valor-total-proposta-${id}`);
        const totalSerie = parseValue(totalEl.textContent);
        const percentual = (totalSerie / totalProposta) * 100;
        percentualEl.textContent = `${percentual.toFixed(2)}%`;
      }
    });
  }

  function getPaymentDateFromStart(startDate, numParcelas, periodicidade) {
    const targetDate = new Date(startDate.getTime());
    if (numParcelas <= 0) return null;
    const monthIncrement = (numParcelas - 1) * periodicidade;
    const initialDay = targetDate.getDate();
    const initialMonth = targetDate.getMonth();
    targetDate.setMonth(initialMonth + monthIncrement);
    if (targetDate.getDate() !== initialDay) {
      targetDate.setDate(0);
    }
    return targetDate;
  }

  function updateSerieDates(serieEl) {
    const id = serieEl.dataset.serieId;
    const isProposta = serieEl.closest("#dados-proposta") !== null;
    const idSuffix = isProposta ? `-proposta-${id}` : `-${id}`;
    const parcelasEl = document.getElementById(`parcelas${idSuffix}`);
    const periodicidadeEl = document.getElementById(`periodicidade${idSuffix}`);

    let mesFimOffset;
    let dataFimDisplay;
    const numParcelas = parseInt(parcelasEl.value) || 0;
    const periodicidade = parseInt(periodicidadeEl.value) || 1;

    if (isProposta) {
      const dataInicioDateInput = document.getElementById(
        `data-inicio-date${idSuffix}`
      );
      const dataInicioReal = getDateFromInput(
        dataInicioDateInput ? dataInicioDateInput.value : null
      );
      if (!dataInicioReal) {
        dataFimDisplay = "Data Inválida";
        mesFimOffset = Infinity;
      } else {
        const dataFimReal = getPaymentDateFromStart(
          dataInicioReal,
          numParcelas,
          periodicidade
        );
        dataFimDisplay = dataFimReal
          ? dataFimReal.toLocaleDateString("pt-BR")
          : "N/A";
        const dataFimBase = dataFimReal
          ? new Date(
              dataFimReal.getFullYear(),
              dataFimReal.getMonth(),
              refDate.getDate()
            )
          : null;
        mesFimOffset = dataFimBase
          ? getMonthOffsetFromDate(dataFimBase)
          : Infinity;
      }
    } else {
      const mesInicioEl = serieEl.querySelector(`#mesInicio${idSuffix}`);
      const mesInicio = parseInt(mesInicioEl ? mesInicioEl.value : 1) || 1;
      const dataInicioEl = document.getElementById(`data-inicio${idSuffix}`);
      if (dataInicioEl) {
        dataInicioEl.textContent = getPaymentDate(mesInicio);
      }
      mesFimOffset =
        mesInicio + (numParcelas > 0 ? (numParcelas - 1) * periodicidade : 0);
      dataFimDisplay = getPaymentDate(mesFimOffset);
    }

    const dataFimEl = document.getElementById(`data-fim${idSuffix}`);
    const dataFimCellEl = document.getElementById(`data-fim-cell${idSuffix}`);
    const alertaEl = document.getElementById(`alerta-fluxo${idSuffix}`);

    if (dataFimEl && numParcelas > 0) {
      dataFimEl.textContent = dataFimDisplay;
      const isHorizontal =
        tipoEmpreendimentoAtual &&
        tipoEmpreendimentoAtual.includes("horizontal");
      if (
        !isHorizontal &&
        isProposta &&
        id !== "financiamento" &&
        id !== "valor_a_vista"
      ) {
        const mesEntregaOffset = parseMesEntregaOffset();
        if (mesEntregaOffset !== Infinity && mesFimOffset > mesEntregaOffset) {
          dataFimCellEl.classList.add("data-invalida");
          if (alertaEl) alertaEl.style.display = "block";
        } else {
          dataFimCellEl.classList.remove("data-invalida");
          if (alertaEl) alertaEl.style.display = "none";
        }
      } else {
        dataFimCellEl.classList.remove("data-invalida");
        if (alertaEl) alertaEl.style.display = "none";
      }
    } else if (dataFimEl) {
      dataFimEl.textContent = "N/A";
      if (dataFimCellEl) dataFimCellEl.classList.remove("data-invalida");
      if (alertaEl) alertaEl.style.display = "none";
    }
  }

  function addPropostaListeners(serieEl) {
    if (!serieEl) return;
    const inputs = serieEl.querySelectorAll(
      "input.proposta-input, select.proposta-input"
    );
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");
    const seriesId = serieEl.dataset.serieId;
    const isPriceSeries =
      isHorizontal &&
      seriesId !== "ato" &&
      seriesId !== "financiamento" &&
      !seriesId.startsWith("adicional_") &&
      seriesId !== "valor_a_vista";

    const dataInicioDateInput = serieEl.querySelector(".data-inicio-date");
    if (dataInicioDateInput) {
      dataInicioDateInput.addEventListener("change", () => {
        updateSerieDates(serieEl);
        debouncedHandlePropostaChange();
      });
    }

    inputs.forEach((input) => {
      const inputId = input.id;
      if (inputId.includes("valor-parcela")) {
        input.addEventListener("keyup", () => formatCurrencyInput(input));
        input.addEventListener("blur", () => formatCurrencyInput(input));
      }
      if (isPriceSeries) {
        if (
          inputId.includes("parcelas-proposta") ||
          inputId.includes("periodicidade-proposta")
        ) {
          input.addEventListener("change", () => {
            recalculatePriceSeriesValue(serieEl);
            updateSerieDates(serieEl);
            debouncedHandlePropostaChange();
          });
        }
      }
      if (isHorizontal && inputId.includes("percentual-nominal-input")) {
        input.addEventListener("keyup", () => formatPercentInput(input));
        input.addEventListener("change", () => {
          recalculatePriceSeriesValue(serieEl);
          debouncedHandlePropostaChange();
        });
      }
      input.addEventListener("input", debouncedHandlePropostaChange);
      if (
        inputId.includes("parcelas-proposta") ||
        inputId.includes("periodicidade-proposta")
      ) {
        input.addEventListener("change", () => updateSerieDates(serieEl));
      }
    });

    const removeBtn = serieEl.querySelector(".remove-serie-btn");
    if (removeBtn) {
      removeBtn.addEventListener("click", () => {
        serieEl.remove();
        handlePropostaChange();
      });
    }
  }

  function adicionarNovaSerie() {
    const currentSeriesCount =
      dadosPropostaContainer.querySelectorAll(".serie-pagamento").length;
    const isValorAVistaMode = dadosPropostaContainer.querySelector(
      '[data-serie-id="valor_a_vista"]'
    );

    if (isValorAVistaMode) {
      showAlertMessage(
        'Para adicionar séries, volte ao modo Padrão ou use o botão "Voltar ao Padrão".'
      );
      return;
    } else if (currentSeriesCount >= 12) {
      showAlertMessage("Limite de 12 séries de pagamentos atingido.");
      return;
    }

    serieAdicionalCounter++;
    const novaSerie = {
      id: `adicional_${serieAdicionalCounter}`,
      nome: `Série Adicional ${serieAdicionalCounter}`,
      percentual: 0,
      parcelas: 1,
      periodicidade: 1,
      mesInicio: 1,
    };
    const defaultStartDateStr = getPaymentDateISO(1);
    const nominalPV = 0;
    const serieEl = createSerieElement(
      novaSerie,
      0,
      true,
      nominalPV,
      true,
      defaultStartDateStr
    );
    dadosPropostaContainer.appendChild(serieEl);
    addPropostaListeners(serieEl);
    updateSerieDates(serieEl);
  }

  function coletarEstadoProposta() {
    const proposta = [];
    const seriesProposta =
      dadosPropostaContainer.querySelectorAll(".serie-pagamento");
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");

    seriesProposta.forEach((serieEl) => {
      const id = serieEl.dataset.serieId;
      const parcelasInput = document.getElementById(`parcelas-proposta-${id}`);
      const valorInput = document.getElementById(
        `valor-parcela-proposta-${id}`
      );
      const periodicidadeSelect = document.getElementById(
        `periodicidade-proposta-${id}`
      );
      const dataInicioDateInput = document.getElementById(
        `data-inicio-date-proposta-${id}`
      );
      const nomeInput = serieEl.querySelector(".serie-nome-proposta");

      let percentualNominalDisplay = null;
      if (isHorizontal) {
        const percentualInput = document.getElementById(
          `percentual-nominal-input-proposta-${id}`
        );
        percentualNominalDisplay = percentualInput
          ? percentualInput.value
          : null;
      }

      if (
        parcelasInput &&
        valorInput &&
        periodicidadeSelect &&
        dataInicioDateInput
      ) {
        proposta.push({
          id: id,
          nome: nomeInput
            ? nomeInput.value
            : serieEl.querySelector("p")?.textContent || id,
          parcelas: parseInt(parcelasInput.value) || 0,
          periodicidade: parseInt(periodicidadeSelect.value) || 1,
          dataInicio: dataInicioDateInput.value,
          valorParcelaDisplay: valorInput.value || "0,00",
          isBaseSeries: !id.startsWith("adicional_") && id !== "valor_a_vista",
          percentualNominalDisplay: percentualNominalDisplay,
        });
      }
    });

    const selectedCondition = isHorizontal ? condicaoPadraoSelect.value : null;
    const m2DesejadoSalvo = isHorizontal ? m2DesejadoInput.value : null;

    return {
      empreendimento: empreendimentoSelecionadoNome,
      unidade: unidadeSelecionada ? unidadeSelecionada.unidade : null,
      diaPagamento: diaPagamentoSelect.value,
      propostaSeries: proposta,
      condicaoPadrao: selectedCondition,
      m2Desejado: m2DesejadoSalvo,
      cliente: clienteInput.value,
      corretor: corretorInput.value,
      gerente: gerenteInput.value,
      imobiliaria: imobiliariaInput.value,
    };
  }

  function exportarPropostaJSON() {
    const estado = coletarEstadoProposta();
    if (!estado.unidade) {
      showAlertMessage("Selecione uma unidade antes de exportar a proposta.");
      return;
    }
    const json = JSON.stringify(estado, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const empreendimentoNome = estado.empreendimento.replace(
      /[^a-zA-Z0-9]/g,
      "_"
    );
    const unidadeNome = estado.unidade.replace(/[^a-zA-Z0-9]/g, "_");
    link.href = url;
    link.download = `proposta_${empreendimentoNome}_${unidadeNome}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function importarPropostaJSON(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const estadoSalvo = JSON.parse(e.target.result);
        if (
          !estadoSalvo.empreendimento ||
          !estadoSalvo.unidade ||
          !estadoSalvo.propostaSeries
        ) {
          throw new Error("Arquivo JSON inválido.");
        }
        if (estadoSalvo.empreendimento !== empreendimentoSelecionadoNome) {
          showAlertMessage(
            `A proposta é para o empreendimento "${estadoSalvo.empreendimento}".`
          );
          return;
        }
        let unidadeCorresponde = estadoSalvo.unidade === unidadeSelect.value;
        if (!unidadeCorresponde) {
          const unitOption = Array.from(unidadeSelect.options).find(
            (opt) => opt.value === estadoSalvo.unidade
          );
          if (unitOption) {
            unidadeSelect.value = estadoSalvo.unidade;
            selectUnit();
            unidadeCorresponde = true;
          } else {
            showAlertMessage(
              `A unidade "${estadoSalvo.unidade}" não foi encontrada.`
            );
            return;
          }
        }
        const isHorizontal =
          tipoEmpreendimentoAtual &&
          tipoEmpreendimentoAtual.includes("horizontal");
        if (isHorizontal) {
          if (estadoSalvo.condicaoPadrao) {
            const conditionOption = Array.from(
              condicaoPadraoSelect.options
            ).find((opt) => opt.value === estadoSalvo.condicaoPadrao);
            if (conditionOption)
              condicaoPadraoSelect.value = estadoSalvo.condicaoPadrao;
          }
          if (estadoSalvo.m2Desejado) {
            m2DesejadoInput.value = estadoSalvo.m2Desejado;
            formatM2Input(m2DesejadoInput);
            updateVGVControls();
          }
          resetTableHeaders(isHorizontal);
          popularTabelas(true);
        }
        renderizarPropostaSalva(estadoSalvo);
      } catch (error) {
        showAlertMessage(`Erro ao carregar o arquivo: ${error.message}`);
      }
    };
    reader.readAsText(file);
  }

  function renderizarPropostaSalva(estadoSalvo) {
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");
    dadosPropostaContainer.innerHTML = "";
    serieAdicionalCounter = 0;
    popularTabelas();

    if (estadoSalvo.diaPagamento) {
      diaPagamentoSelect.value = estadoSalvo.diaPagamento;
      updatePrimeiraParcelaDisplay();
    }
    clienteInput.value = estadoSalvo.cliente || "";
    corretorInput.value = estadoSalvo.corretor || "";
    gerenteInput.value = estadoSalvo.gerente || "";
    imobiliariaInput.value = estadoSalvo.imobiliaria || "";

    const seriesAProcessar = estadoSalvo.propostaSeries.sort(
      (a, b) => a.isBaseSeries - b.isBaseSeries
    );
    seriesAProcessar.forEach((serieData) => {
      const isBaseSeries = serieData.isBaseSeries;
      const seriesId = serieData.id;
      const idSuffix = `-proposta-${seriesId}`;
      let seriePropostaEl = dadosPropostaContainer.querySelector(
        `[data-serie-id="${seriesId}"]`
      );

      if (!isBaseSeries && !seriePropostaEl) {
        if (seriesId.startsWith("adicional_")) {
          const num = parseInt(seriesId.split("_")[1]);
          if (!isNaN(num) && num > serieAdicionalCounter)
            serieAdicionalCounter = num;
        }
        const baseSerie = {
          id: seriesId,
          nome: seriesId === "valor_a_vista" ? "VALOR À VISTA" : serieData.nome,
          parcelas: 1,
          periodicidade: 1,
          mesInicio: 1,
        };
        seriePropostaEl = createSerieElement(
          baseSerie,
          0,
          true,
          0,
          true,
          serieData.dataInicio
        );
        dadosPropostaContainer.appendChild(seriePropostaEl);
        addPropostaListeners(seriePropostaEl);
      } else if (!seriePropostaEl && isBaseSeries) return;

      const parcelasInput = document.getElementById(`parcelas${idSuffix}`);
      const periodicidadeSelect = document.getElementById(
        `periodicidade${idSuffix}`
      );
      const dataInicioDateInput = document.getElementById(
        `data-inicio-date-proposta-${seriesId}`
      );
      const nomeInput = seriePropostaEl.querySelector(".serie-nome-proposta");
      const valorInput = document.getElementById(`valor-parcela${idSuffix}`);
      const percentualInput = document.getElementById(
        `percentual-nominal-input-proposta-${seriesId}`
      );

      if (nomeInput) nomeInput.value = serieData.nome;
      if (parcelasInput) parcelasInput.value = serieData.parcelas;
      if (periodicidadeSelect)
        periodicidadeSelect.value = serieData.periodicidade;
      if (dataInicioDateInput) dataInicioDateInput.value = serieData.dataInicio;
      if (percentualInput && serieData.percentualNominalDisplay)
        percentualInput.value = serieData.percentualNominalDisplay;

      const isPriceSeriesLogic =
        isHorizontal &&
        seriesId !== "ato" &&
        seriesId !== "financiamento" &&
        !isBaseSeries;
      if (!isPriceSeriesLogic && valorInput)
        valorInput.value = serieData.valorParcelaDisplay;

      recalculatePriceSeriesValue(seriePropostaEl);
      updateSerieDates(seriePropostaEl);
    });
    handlePropostaChange();
  }

  function getFluxo(container, options = {}) {
    let fluxo = [];
    let maxMes = 0;
    const series = container.querySelectorAll(".serie-pagamento");
    const isProposta = container.id === "dados-proposta";

    series.forEach((serieEl) => {
      const id = serieEl.dataset.serieId;
      if (options.exclude && options.exclude.includes(id)) return;
      const idSuffix = isProposta ? `-proposta-${id}` : `-${id}`;
      const parcelasEl = document.getElementById(`parcelas${idSuffix}`);
      const periodicidadeEl = document.getElementById(
        `periodicidade${idSuffix}`
      );
      const valorEl = document.getElementById(`valor-parcela${idSuffix}`);
      if (!parcelasEl || !periodicidadeEl || !valorEl) return;

      let mesInicio;
      if (isProposta) {
        const dataInicioDateInput = document.getElementById(
          `data-inicio-date${idSuffix}`
        );
        const dataInicioReal = getDateFromInput(
          dataInicioDateInput ? dataInicioDateInput.value : null
        );
        mesInicio = getMonthOffsetFromDate(dataInicioReal);
      } else {
        const mesInicioEl = serieEl.querySelector(`#mesInicio${idSuffix}`);
        mesInicio = parseInt(mesInicioEl ? mesInicioEl.value : 1) || 1;
      }
      const parcelas = parseInt(parcelasEl.value) || 0;
      const periodicidade = parseInt(periodicidadeEl.value) || 1;
      const valorParcela = isProposta
        ? parseValue(valorEl.value)
        : parseValue(valorEl.textContent);

      if (id === "valor_a_vista") {
        if (!fluxo[mesInicio]) fluxo[mesInicio] = 0;
        fluxo[mesInicio] += valorParcela;
        if (mesInicio > maxMes) maxMes = mesInicio;
        return;
      }
      for (let i = 0; i < parcelas; i++) {
        const mes = mesInicio + i * periodicidade;
        if (!fluxo[mes]) fluxo[mes] = 0;
        fluxo[mes] += valorParcela;
        if (mes > maxMes) maxMes = mes;
      }
    });
    const fluxoCompleto = [];
    for (let i = 0; i <= maxMes; i++) fluxoCompleto.push(fluxo[i] || 0);
    return fluxoCompleto;
  }

  function calculateHybridCaptacao(container) {
    const mesEntregaOffset = parseMesEntregaOffset();
    const isTabela = container.id === "dados-tabela";
    let totalPre = 0;
    let totalPos = 0;
    const series = container.querySelectorAll(".serie-pagamento");
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");
    if (isHorizontal) {
      const baseValue = isTabela ? valorTabelaAtual : vgvDesejado;
      return { totalPre: baseValue, totalPos: 0 };
    }
    series.forEach((serieEl) => {
      const id = serieEl.dataset.serieId;
      const idSuffix = isTabela ? `-${id}` : `-proposta-${id}`;
      const valorTotalEl = document.getElementById(`valor-total${idSuffix}`);
      const valorTotalSerie = parseValue(valorTotalEl.textContent);
      if (valorTotalSerie === 0) return;
      if (id === "financiamento") {
        totalPos += valorTotalSerie;
        return;
      }
      if (id === "valor_a_vista") {
        totalPre += valorTotalSerie;
        return;
      }

      const parcelas =
        parseInt(document.getElementById(`parcelas${idSuffix}`).value) || 0;
      const periodicidade =
        parseInt(document.getElementById(`periodicidade${idSuffix}`).value) ||
        1;
      const valorParcela = parcelas > 0 ? valorTotalSerie / parcelas : 0;
      let mesInicio;
      if (isTabela) {
        const mesInicioEl = serieEl.querySelector(`#mesInicio${idSuffix}`);
        mesInicio = parseInt(mesInicioEl ? mesInicioEl.value : 1) || 1;
      } else {
        const dataInicioDateInput = document.getElementById(
          `data-inicio-date${idSuffix}`
        );
        const dataInicioReal = getDateFromInput(
          dataInicioDateInput ? dataInicioDateInput.value : null
        );
        mesInicio = getMonthOffsetFromDate(dataInicioReal);
      }
      for (let i = 0; i < parcelas; i++) {
        const mes = mesInicio + i * periodicidade;
        if (mes < mesEntregaOffset) totalPre += valorParcela;
        else totalPos += valorParcela;
      }
    });
    return { totalPre, totalPos };
  }

  function calcularVPL(fluxo, taxa) {
    let vplDescontado = 0;
    for (let t = 1; t < fluxo.length; t++)
      vplDescontado += (fluxo[t] || 0) / Math.pow(1 + taxa, t - 1);
    return vplDescontado;
  }

  function calcularFatorSomaVPLSerie(serieEl, taxaVPL) {
    const id = serieEl.dataset.serieId;
    const idSuffix = `-proposta-${id}`;
    const parcelasEl = document.getElementById(`parcelas${idSuffix}`);
    const periodicidadeEl = document.getElementById(`periodicidade${idSuffix}`);
    if (!parcelasEl || !periodicidadeEl) return 0;
    const numParcelas = parseInt(parcelasEl.value) || 0;
    const periodicidade = parseInt(periodicidadeEl.value) || 1;
    const dataInicioDateInput = document.getElementById(
      `data-inicio-date${idSuffix}`
    );
    const dataInicioReal = getDateFromInput(
      dataInicioDateInput ? dataInicioDateInput.value : null
    );
    const mesInicio = getMonthOffsetFromDate(dataInicioReal);
    let fatorSoma = 0;
    if (id === "valor_a_vista")
      fatorSoma += 1 / Math.pow(1 + taxaVPL, mesInicio - 1);
    else {
      for (let i = 0; i < numParcelas; i++) {
        const mes = mesInicio + i * periodicidade;
        fatorSoma += 1 / Math.pow(1 + taxaVPL, mes - 1);
      }
    }
    return fatorSoma;
  }

  function calcularSomasAnuais(fluxo) {
    let somas = [0, 0, 0, 0];
    for (let t = 1; t < fluxo.length; t++) {
      if (t >= 1 && t <= 12) somas[0] += fluxo[t];
      else if (t >= 13 && t <= 24) somas[1] += fluxo[t];
      else if (t >= 25 && t <= 36) somas[2] += fluxo[t];
      else if (t >= 37 && t <= 48) somas[3] += fluxo[t];
    }
    return somas;
  }

  function getCumulativeFluxo(fluxo) {
    let cumulative = 0;
    return fluxo.slice(1).map((val) => {
      cumulative += val;
      return cumulative;
    });
  }

  function updateCumulativeChart(fluxoTabela, fluxoProposta) {
    const ctx = document
      .getElementById("cumulativeFlowChart")
      ?.getContext("2d");
    if (!ctx) return;
    const maxMes = Math.max(fluxoTabela.length, fluxoProposta.length) - 1;
    if (maxMes <= 0) {
      if (cumulativeChartInstance) {
        cumulativeChartInstance.destroy();
        cumulativeChartInstance = null;
      }
      return;
    }
    const labels = [];
    for (let mes = 1; mes <= maxMes; mes++) {
      const date = getDateFromMonthOffset(mes);
      labels.push(
        `${date.toLocaleString("pt-BR", { month: "short" }).slice(0, 3)}/${date
          .getFullYear()
          .toString()
          .slice(-2)}`
      );
    }
    const cumulativeTabela = getCumulativeFluxo(fluxoTabela);
    const cumulativeProposta = getCumulativeFluxo(fluxoProposta);

    const data = {
      labels: labels,
      datasets: [
        {
          label: "Tabela Padrão (Acumulado)",
          data: cumulativeTabela,
          borderColor: "rgba(10, 54, 98, 1)",
          backgroundColor: "rgba(10, 54, 98, 0.1)",
          tension: 0.2,
          fill: false,
          pointRadius: 3,
        },
        {
          label: "Simulação Proposta (Acumulado)",
          data: cumulativeProposta,
          borderColor: "rgba(185, 28, 28, 1)",
          backgroundColor: "rgba(185, 28, 28, 0.1)",
          tension: 0.2,
          fill: false,
          pointRadius: 3,
        },
      ],
    };
    const config = {
      type: "line",
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "top", labels: { font: { size: 12 } } },
          tooltip: {
            callbacks: {
              label: (context) =>
                (context.dataset.label || "") +
                ": " +
                formatadorBRL.format(context.parsed.y),
            },
          },
        },
        scales: {
          x: { title: { display: true, text: "Meses", font: { size: 14 } } },
          y: {
            title: {
              display: true,
              text: "Valor Acumulado (R$)",
              font: { size: 14 },
            },
            ticks: {
              callback: (value) =>
                Math.abs(value) >= 1000000
                  ? formatadorBRL.format(value / 1000000) + "M"
                  : formatadorBRL.format(value),
            },
          },
        },
      },
    };
    if (cumulativeChartInstance) {
      cumulativeChartInstance.data = data;
      cumulativeChartInstance.update();
    } else cumulativeChartInstance = new Chart(ctx, config);
  }

  function updateValidadores() {
    parseMesEntregaOffset();
    const valorProposta = calcularValorProposta();
    const totalGeralTabela = valorTabelaAtual;
    const taxaVPL = getTaxaVPL();
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");

    const formatBRL_M2 = (value) => {
      const options = {
        style: "currency",
        currency: "BRL",
        minimumFractionDigits: isHorizontal ? 0 : 2,
        maximumFractionDigits: isHorizontal ? 0 : 2,
      };
      return new Intl.NumberFormat("pt-BR", options).format(value);
    };

    if (priceAlertEl)
      priceAlertEl.textContent = `ALERTA PRICE (Horizontal): O % Nominal (Editável) das séries padrão é editável. Ao alterá-lo, o Valor da Parcela é recalculado automaticamente com juros de ${taxaVPLInput.value} (exceto Ato) pela Tabela PRICE, baseado no VGV Desejado.`;

    const boxesToToggle = [
      document.getElementById("val-comparativo-box"),
      document.getElementById("pre-chaves-box"),
      document.getElementById("pos-chaves-box"),
      document.getElementById("recebimento-anual-box"),
      document.getElementById("fluxo-grafico-box"),
      document.getElementById("fluxo-preview-box"),
    ];
    boxesToToggle.forEach((el) => {
      if (el) el.style.display = isHorizontal ? "none" : "block";
    });
    const vplBox = document.getElementById("vpl-comparativo-box");
    const m2Box = document.getElementById("m2-comparativo-box");
    if (vplBox) vplBox.style.display = "block";
    if (m2Box) m2Box.style.display = "block";

    if (!isHorizontal) {
      const diffAbs = valorProposta - totalGeralTabela;
      const diffPerc =
        totalGeralTabela > 0 ? (diffAbs / totalGeralTabela) * 100 : 0;
      document.getElementById("val-tabela").textContent =
        formatadorBRL.format(totalGeralTabela);
      document.getElementById("val-proposta").textContent =
        formatadorBRL.format(valorProposta);
      const diffAbsEl = document.getElementById("val-diff-abs");
      const diffPercEl = document.getElementById("val-diff-perc");
      diffAbsEl.textContent = formatadorBRL.format(diffAbs);
      diffPercEl.textContent = `${diffPerc.toFixed(2)}%`;
      diffAbsEl.className = diffAbs >= 0 ? "diff-pos" : "diff-neg";
      diffPercEl.className = diffPerc >= 0 ? "diff-pos" : "diff-neg";
    }

    const fluxoTabela = getFluxo(dadosTabelaContainer);
    const fluxoProposta = getFluxo(dadosPropostaContainer);
    const vplTabela = calcularVPL(fluxoTabela, taxaVPL);
    const vplProposta = calcularVPL(fluxoProposta, taxaVPL);
    document.getElementById("vpl-tabela").textContent =
      formatadorBRL.format(vplTabela);
    document.getElementById("vpl-proposta").textContent =
      formatadorBRL.format(vplProposta);

    const vplDiffAbs = vplProposta - vplTabela;
    const vplDiffPerc = vplTabela > 0 ? (vplDiffAbs / vplTabela) * 100 : 0;
    const vplDiffAbsEl = document.getElementById("vpl-diff-abs");
    const vplDiffPercEl = document.getElementById("vpl-diff-perc");
    vplDiffAbsEl.textContent = formatadorBRL.format(vplDiffAbs);
    vplDiffPercEl.textContent = `${vplDiffPerc.toFixed(2)}%`;
    vplDiffAbsEl.className = vplDiffAbs >= 0 ? "diff-pos" : "diff-neg";
    vplDiffPercEl.className = vplDiffPerc >= 0 ? "diff-pos" : "diff-neg";

    const areaTotal = areaTotalAtual;
    const nominalPropostaBase = isHorizontal ? vgvDesejado : valorProposta;
    const precoM2NominalTabela =
      areaTotal > 0 ? totalGeralTabela / areaTotal : 0;
    const precoM2NominalProposta =
      areaTotal > 0 ? nominalPropostaBase / areaTotal : 0;
    const precoM2PresenteTabela = areaTotal > 0 ? vplTabela / areaTotal : 0;
    const precoM2PresenteProposta = areaTotal > 0 ? vplProposta / areaTotal : 0;

    const m2NominalDiffAbs = precoM2NominalProposta - precoM2NominalTabela;
    const m2NominalDiffPerc =
      precoM2NominalTabela > 0
        ? (m2NominalDiffAbs / precoM2NominalTabela) * 100
        : 0;
    const m2PresenteDiffAbs = precoM2PresenteProposta - precoM2PresenteTabela;
    const m2PresenteDiffPerc =
      precoM2PresenteTabela > 0
        ? (m2PresenteDiffAbs / precoM2PresenteTabela) * 100
        : 0;

    document.getElementById("m2-nominal-tabela").textContent =
      formatBRL_M2(precoM2NominalTabela);
    document.getElementById("m2-nominal-proposta").textContent = formatBRL_M2(
      precoM2NominalProposta
    );
    document.getElementById("m2-presente-tabela").textContent = formatBRL_M2(
      precoM2PresenteTabela
    );
    document.getElementById("m2-presente-proposta").textContent = formatBRL_M2(
      precoM2PresenteProposta
    );

    const m2NominalDiffAbsEl = document.getElementById("m2-diff-abs-nominal");
    const m2PresenteDiffAbsEl = document.getElementById("m2-diff-abs-presente");
    m2NominalDiffAbsEl.textContent = formatadorBRL.format(m2NominalDiffAbs);
    m2PresenteDiffAbsEl.textContent = formatadorBRL.format(m2PresenteDiffAbs);
    m2NominalDiffAbsEl.className =
      m2NominalDiffAbs >= 0 ? "diff-pos" : "diff-neg";
    m2PresenteDiffAbsEl.className =
      m2PresenteDiffAbs >= 0 ? "diff-pos" : "diff-neg";

    const m2NominalDiffPercEl = document.getElementById("m2-diff-perc-nominal");
    const m2PresenteDiffPercEl = document.getElementById(
      "m2-diff-perc-presente"
    );
    m2NominalDiffPercEl.textContent = `${m2NominalDiffPerc.toFixed(2)}%`;
    m2PresenteDiffPercEl.textContent = `${m2PresenteDiffPerc.toFixed(2)}%`;
    m2NominalDiffPercEl.className =
      m2NominalDiffPerc >= 0 ? "diff-pos" : "diff-neg";
    m2PresenteDiffPercEl.className =
      m2PresenteDiffPerc >= 0 ? "diff-pos" : "diff-neg";

    if (!isHorizontal) {
      const captacaoTabela = calculateHybridCaptacao(dadosTabelaContainer);
      const captacaoProposta = calculateHybridCaptacao(dadosPropostaContainer);
      const preChavesTabela = captacaoTabela.totalPre;
      const preChavesTabelaPerc =
        totalGeralTabela > 0 ? (preChavesTabela / totalGeralTabela) * 100 : 0;
      const preChavesProposta = captacaoProposta.totalPre;
      const preChavesPropostaPerc =
        valorProposta > 0 ? (preChavesProposta / valorProposta) * 100 : 0;
      const preChavesDiffAbs = preChavesProposta - preChavesTabela;
      const preChavesDiffPerc =
        preChavesTabela > 0 ? (preChavesDiffAbs / preChavesTabela) * 100 : 0;

      document.getElementById("prechaves-tabela").textContent =
        formatadorBRL.format(preChavesTabela);
      document.getElementById(
        "prechaves-tabela-perc"
      ).textContent = `${preChavesTabelaPerc.toFixed(2)}%`;
      document.getElementById("prechaves-proposta").textContent =
        formatadorBRL.format(preChavesProposta);
      document.getElementById(
        "prechaves-proposta-perc"
      ).textContent = `${preChavesPropostaPerc.toFixed(2)}%`;

      const preChavesDiffAbsEl = document.getElementById("prechaves-diff-abs");
      const preChavesDiffPercEl = document.getElementById(
        "prechaves-diff-perc"
      );
      preChavesDiffAbsEl.textContent = formatadorBRL.format(preChavesDiffAbs);
      preChavesDiffPercEl.textContent = `${preChavesDiffPerc.toFixed(2)}%`;
      preChavesDiffAbsEl.className =
        preChavesDiffAbs >= 0 ? "diff-pos" : "diff-neg";
      preChavesDiffPercEl.className =
        preChavesDiffPerc >= 0 ? "diff-pos" : "diff-neg";

      const posChavesTabela = captacaoTabela.totalPos;
      const posChavesTabelaPerc =
        totalGeralTabela > 0 ? (posChavesTabela / totalGeralTabela) * 100 : 0;
      const posChavesProposta = captacaoProposta.totalPos;
      const posChavesPropostaPerc =
        valorProposta > 0 ? (posChavesProposta / valorProposta) * 100 : 0;
      const posChavesDiffAbs = posChavesProposta - posChavesTabela;
      const posChavesDiffPerc =
        posChavesTabela > 0 ? (posChavesDiffAbs / posChavesTabela) * 100 : 0;

      document.getElementById("poschaves-tabela").textContent =
        formatadorBRL.format(posChavesTabela);
      document.getElementById(
        "poschaves-tabela-perc"
      ).textContent = `${posChavesTabelaPerc.toFixed(2)}%`;
      document.getElementById("poschaves-proposta").textContent =
        formatadorBRL.format(posChavesProposta);
      document.getElementById(
        "poschaves-proposta-perc"
      ).textContent = `${posChavesPropostaPerc.toFixed(2)}%`;

      const posChavesDiffAbsEl = document.getElementById("poschaves-diff-abs");
      const posChavesDiffPercEl = document.getElementById(
        "poschaves-diff-perc"
      );
      posChavesDiffAbsEl.textContent = formatadorBRL.format(posChavesDiffAbs);
      posChavesDiffPercEl.textContent = `${posChavesDiffPerc.toFixed(2)}%`;
      posChavesDiffAbsEl.className =
        posChavesDiffAbs >= 0 ? "diff-pos" : "diff-neg";
      posChavesDiffPercEl.className =
        posChavesDiffPerc >= 0 ? "diff-pos" : "diff-neg";

      const anuaisTabela = calcularSomasAnuais(fluxoTabela);
      const anuaisProposta = calcularSomasAnuais(fluxoProposta);
      for (let i = 0; i < 4; i++) {
        const valTabela = anuaisTabela[i],
          valProposta = anuaisProposta[i];
        const diffAbsAno = valProposta - valTabela;
        const diffPercAno = valTabela > 0 ? (diffAbsAno / valTabela) * 100 : 0;
        document.getElementById(`ano${i + 1}-tabela`).textContent =
          formatadorBRL.format(valTabela);
        document.getElementById(`ano${i + 1}-proposta`).textContent =
          formatadorBRL.format(valProposta);
        const diffAbsEl = document.getElementById(`ano${i + 1}-diff-abs`);
        const diffPercEl = document.getElementById(`ano${i + 1}-diff-perc`);
        diffAbsEl.textContent = formatadorBRL.format(diffAbsAno);
        diffPercEl.textContent = `${diffPercAno.toFixed(2)}%`;
        diffAbsEl.className = diffAbsAno >= 0 ? "diff-pos" : "diff-neg";
        diffPercEl.className = diffAbsAno >= 0 ? "diff-pos" : "diff-neg";
      }
      updateFluxoPreviewTable(fluxoTabela, fluxoProposta);
      updateCumulativeChart(fluxoTabela, fluxoProposta);
    }
  }

  function updateFluxoPreviewTable(fluxoTabela, fluxoProposta) {
    const tableBody = document.querySelector("#fluxo-preview-table tbody");
    if (!tableBody) return;
    const maxMes = Math.max(fluxoTabela.length, fluxoProposta.length) - 1;
    let tableHTML = "";
    for (let mes = 1; mes <= maxMes; mes++) {
      tableHTML += `<tr><td>${getPaymentDate(
        mes
      )}</td><td>${formatadorBRL.format(
        fluxoTabela[mes] || 0
      )}</td><td>${formatadorBRL.format(fluxoProposta[mes] || 0)}</td></tr>`;
    }
    tableBody.innerHTML = tableHTML;
  }

  function abrirModalDesconto() {
    inputDescontoPerc.value = "";
    selectDescontoSerie.innerHTML = "";
    const seriesProposta =
      dadosPropostaContainer.querySelectorAll(".serie-pagamento");
    let hasSeries = false;
    seriesProposta.forEach((serieEl) => {
      const id = serieEl.dataset.serieId;
      const numParcelas =
        parseInt(document.getElementById(`parcelas-proposta-${id}`).value) || 0;
      if (id !== "valor_a_vista" && numParcelas > 0) {
        const option = document.createElement("option");
        option.value = id;
        option.textContent =
          serieEl.querySelector(".serie-nome-proposta")?.value ||
          serieEl.querySelector("p")?.textContent ||
          id;
        selectDescontoSerie.appendChild(option);
        hasSeries = true;
      }
    });
    if (!hasSeries) {
      showAlertMessage("Não há séries válidas.");
      return;
    }
    modalDesconto.style.display = "flex";
  }

  function fecharModalDesconto() {
    modalDesconto.style.display = "none";
  }

  function confirmarDesconto() {
    const percDesconto = parseFloat(inputDescontoPerc.value.replace(",", "."));
    const serieIdAlvo = selectDescontoSerie.value;
    if (isNaN(percDesconto) || percDesconto < 0 || percDesconto > 100)
      return showAlertMessage("Percentual inválido.");
    const taxaVPL = getTaxaVPL();
    const vplTabela = calcularVPL(getFluxo(dadosTabelaContainer), taxaVPL);
    const vplMetaProposta = vplTabela * (1 - percDesconto / 100);
    const vplOutrasSeries = calcularVPL(
      getFluxo(dadosPropostaContainer, { exclude: [serieIdAlvo] }),
      taxaVPL
    );
    const vplNecessarioSerieAlvo = vplMetaProposta - vplOutrasSeries;
    const serieEl = dadosPropostaContainer.querySelector(
      `.serie-pagamento[data-serie-id="${serieIdAlvo}"]`
    );
    const fatorSoma = calcularFatorSomaVPLSerie(serieEl, taxaVPL);
    if (fatorSoma === 0) return showAlertMessage("Erro no fator de soma.");
    let novoValorParcela = vplNecessarioSerieAlvo / fatorSoma;
    if (novoValorParcela < 0) return showAlertMessage("Desconto excessivo.");
    const inputValorParcela = document.getElementById(
      `valor-parcela-proposta-${serieIdAlvo}`
    );
    if (inputValorParcela) {
      inputValorParcela.value = novoValorParcela.toFixed(2).replace(".", ",");
      formatCurrencyInput(inputValorParcela);
    }
    fecharModalDesconto();
    handlePropostaChange();
  }

  function setupSelectListeners() {
    unidadeSelect.addEventListener("change", selectUnit);
    diaPagamentoSelect.addEventListener("change", updatePrimeiraParcelaDisplay);
    taxaVPLInput.addEventListener("input", () =>
      formatPercentInput(taxaVPLInput)
    );
    taxaVPLInput.addEventListener("change", () => {
      if (
        tipoEmpreendimentoAtual &&
        tipoEmpreendimentoAtual.includes("horizontal")
      ) {
        dadosPropostaContainer
          .querySelectorAll(".serie-pagamento")
          .forEach(recalculatePriceSeriesValue);
      }
      updateValidadores();
    });
    m2DesejadoInput.addEventListener("input", handleM2DesejadoChange);
    addSerieBtn.addEventListener("click", adicionarNovaSerie);
    document
      .getElementById("resetPropostaBtn")
      .addEventListener("click", resetarProposta);
    valorAVistaBtn.addEventListener("click", aplicarValorAVista);
    exportarFluxosBtn.addEventListener("click", exportarFluxosCSV);
    exportarPDFBtn.addEventListener("click", exportarPDF);
    returnHomeBtn.addEventListener("click", returnToHome);
    exportarPropostaBtn.addEventListener("click", exportarPropostaJSON);
    importarPropostaTriggerBtn.addEventListener("click", () =>
      importarPropostaInput.click()
    );
    importarPropostaInput.addEventListener("change", importarPropostaJSON);
    aplicarDescontoBtn.addEventListener("click", abrirModalDesconto);
    btnCancelarDesconto.addEventListener("click", fecharModalDesconto);
    btnConfirmarDesconto.addEventListener("click", confirmarDesconto);
    modalDesconto.addEventListener("click", (e) => {
      if (e.target === modalDesconto) fecharModalDesconto();
    });
    const exportUnidadesBtn = document.getElementById("exportarUnidadesCSVBtn");
    if (exportUnidadesBtn)
      exportUnidadesBtn.addEventListener(
        "click",
        exportarUnidadesDisponiveisCSV
      );
  }

  function exportarFluxosCSV() {
    const fluxoTabela = getFluxo(dadosTabelaContainer),
      fluxoProposta = getFluxo(dadosPropostaContainer);
    const maxMes = Math.max(fluxoTabela.length, fluxoProposta.length) - 1;
    let csvContent = "Data;Fluxo Tabela (R$);Fluxo Proposta (R$)\n";
    for (let mes = 1; mes <= maxMes; mes++)
      csvContent += `${getPaymentDate(mes)};${(fluxoTabela[mes] || 0)
        .toFixed(2)
        .replace(".", ",")};${(fluxoProposta[mes] || 0)
        .toFixed(2)
        .replace(".", ",")}\n`;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    );
    link.download = `fluxos_${unidadeSelect.value || "unidade"}.csv`;
    link.click();
  }

  function exportarUnidadesDisponiveisCSV() {
    if (!empreendimentoSelecionadoNome)
      return showAlertMessage("Selecione um empreendimento.");
    const filtradas = unidadesDB
      .filter(
        (u) =>
          u.empreendimento === empreendimentoSelecionadoNome &&
          (u.status_da_unidade || "").toLowerCase().includes("disponível")
      )
      .sort((a, b) => (a.unidade || "").localeCompare(b.unidade || ""));
    let csv = "Empreendimento;Unidade;Status;Área;Valor;Mês Entrega\n";
    filtradas.forEach(
      (u) =>
        (csv += `${empreendimentoSelecionadoNome};${u.unidade};${
          u.status_da_unidade
        };${String(u.area_total).replace(".", ",")};${parseValue(
          u.valor_de_tabela
        )
          .toFixed(2)
          .replace(".", ",")};${u.mes_de_entrega}\n`)
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" })
    );
    link.download = `unidades_disponiveis.csv`;
    link.click();
  }

  function exportarPDF() {
    const fileName = `PV_${empreendimentoSelecionadoNome}_${unidadeSelect.value}.pdf`;
    const p1 = document.getElementById("pdf-page-1"),
      p2 = document.getElementById("pdf-page-2");
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "mm", "a4");
    const isHorizontal =
      tipoEmpreendimentoAtual && tipoEmpreendimentoAtual.includes("horizontal");

    const hideList = [
      document.getElementById("returnHomeBtn"),
      document.getElementById("alerta-soma-nominal"),
      ...document.querySelectorAll(".button-container"),
      ...document.querySelectorAll(".remove-col"),
    ];
    hideList.forEach((el) => {
      if (el) el.style.display = "none";
    });

    p2.style.display = "none";
    html2canvas(p1, { scale: 1, useCORS: true })
      .then((c1) => {
        pdf.addImage(
          c1.toDataURL("image/jpeg", 0.8),
          "JPEG",
          0,
          0,
          210,
          c1.height * (210 / c1.width)
        );
        pdf.addPage();
        p1.style.display = "none";
        p2.style.display = "block";
        return html2canvas(p2, { scale: 1, useCORS: true });
      })
      .then((c2) => {
        pdf.addImage(
          c2.toDataURL("image/jpeg", 0.8),
          "JPEG",
          0,
          0,
          210,
          c2.height * (210 / c2.width)
        );
        pdf.save(fileName);
        p1.style.display = "block";
        p2.style.display = "block";
        hideList.forEach((el) => {
          if (el) el.style.display = "flex";
        });
        handlePropostaChange();
      });
  }

  function resetarProposta() {
    if (tipoEmpreendimentoAtual?.includes("horizontal")) {
      m2DesejadoInput.value = m2DesejadoOriginal.toFixed(2).replace(".", ",");
      formatM2Input(m2DesejadoInput);
      updateVGVControls();
    }
    popularTabelas(false);
  }

  function aplicarValorAVista() {
    const baseValue = tipoEmpreendimentoAtual?.includes("horizontal")
      ? vgvDesejado
      : valorTabelaAtual;
    if (baseValue === 0) return;
    const vplTabela = calcularVPL(getFluxo(dadosTabelaContainer), getTaxaVPL());
    dadosPropostaContainer.innerHTML = "";
    const serieVistaEl = createSerieElement(
      {
        id: "valor_a_vista",
        nome: "VALOR À VISTA",
        percentual: 0,
        parcelas: 1,
        periodicidade: 1,
        mesInicio: 1,
      },
      vplTabela,
      true,
      0,
      true,
      getPaymentDateISO(1)
    );
    dadosPropostaContainer.appendChild(serieVistaEl);
    addPropostaListeners(serieVistaEl);
    updateSerieDates(serieVistaEl);
    handlePropostaChange();
  }

  function updatePrimeiraParcelaDisplay() {
    updateRefDate();
    parseMesEntregaOffset();
    document.querySelectorAll(".serie-pagamento").forEach((serieEl) => {
      if (serieEl.closest("#dados-proposta")) {
        const input = serieEl.querySelector(".data-inicio-date");
        if (input) {
          const date =
            getDateFromInput(input.value) || getDateFromMonthOffset(1);
          date.setDate(parseInt(diaPagamentoSelect.value));
          input.value = date.toISOString().substring(0, 10);
        }
      }
      updateSerieDates(serieEl);
    });
    updateValidadores();
  }

  async function boot() {
    updateDate();
    setupSelectListeners();
    await fetchAllData();
    if (
      empreendimentosVerticais.length + empreendimentosHorizontais.length ===
      1
    )
      selectEmpreendimentoHome(
        empreendimentosVerticais[0] || empreendimentosHorizontais[0]
      );
    else {
      homeView.style.display = "block";
      appView.style.display = "none";
    }
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
