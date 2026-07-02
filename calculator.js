document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('calculatorForm');
    const methodSelect = document.getElementById('method');
    const methodHint = document.getElementById('methodHint');
    const errorAlert = document.getElementById('errorAlert');
    const resultShear = document.getElementById('resultShearAnalogy');
    const resultGamma = document.getElementById('resultGamma');

    methodSelect.addEventListener('change', updateMethodHint);
    form.addEventListener('submit', handleCalculate);

    function updateMethodHint() {
        if (methodSelect.value === 'shear-analogy') {
            methodHint.textContent = 'Supports 3-9 layers (must be symmetric)';
        } else {
            methodHint.textContent = 'Supports 3 or 5 layers only';
        }
    }

    function handleCalculate(e) {
        e.preventDefault();
        hideError();
        hideResults();

        const method = methodSelect.value;
        const gradeName = document.getElementById('grade').value;
        const totalLayers = parseInt(document.getElementById('totalLayers').value);
        const thickness = parseFloat(document.getElementById('thickness').value);
        const spanLength = parseFloat(document.getElementById('spanLength').value);

        if (!gradeName || !totalLayers || !thickness || !spanLength) {
            showError('Semua field harus diisi.');
            return;
        }

        const grade = GRADE_LIST[gradeName];
        if (!grade) {
            showError('Grade material tidak valid.');
            return;
        }

        try {
            const layup = new CLTLayupType(grade, totalLayers, thickness, spanLength);
            let calculator;

            if (method === 'shear-analogy') {
                calculator = new ShearAnalogyMethod();
            } else {
                calculator = new GammaMethod();
            }

            const result = calculator.calculate(layup);
            renderResult(method, result);
        } catch (err) {
            showError(err.message);
        }
    }

    function renderResult(method, result) {
        if (method === 'shear-analogy') {
            renderShearAnalogy(result);
            resultShear.classList.add('active');
        } else {
            renderGamma(result);
            resultGamma.classList.add('active');
        }
    }

    function renderShearAnalogy(result) {
        document.getElementById('saTotal').textContent = result.totalThickness;
        document.getElementById('saNA').textContent = result.neutralAxis.toFixed(2);
        document.getElementById('saEIeff').textContent = formatNumber(result.EI_eff);

        const tbody = document.getElementById('saTableBody');
        tbody.innerHTML = '';

        result.layerProperties.forEach(function (prop) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td>' + prop.layerIndex + '</td>' +
                '<td>' + prop.thickness + '</td>' +
                '<td>' + prop.orientation + '°</td>' +
                '<td>' + prop.yi.toFixed(2) + '</td>' +
                '<td>' + prop.ai.toFixed(2) + '</td>' +
                '<td>' + prop.Ei + '</td>' +
                '<td>' + prop.Gi + '</td>' +
                '<td>' + formatNumber(prop.EIi) + '</td>';
            tbody.appendChild(tr);
        });
    }

    function renderGamma(result) {
        document.getElementById('gmTotal').textContent = result.totalThickness;
        document.getElementById('gmNA').textContent = result.neutralAxis.toFixed(2);
        document.getElementById('gmEIeff').textContent = formatNumber(result.EI_eff);

        const tbody = document.getElementById('gmTableBody');
        tbody.innerHTML = '';

        result.layerProperties.forEach(function (prop) {
            const gammaStr = prop.gammaI !== null ? prop.gammaI.toFixed(10) : '-';
            const aiStr = prop.gammaI !== null ? prop.ai.toFixed(4) : '-';
            const eiStr = prop.EIi > 0 ? formatNumber(prop.EIi) : '-';

            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td>' + prop.layerIndex + '</td>' +
                '<td>' + prop.thickness + '</td>' +
                '<td>' + prop.orientation + '°</td>' +
                '<td>' + gammaStr + '</td>' +
                '<td>' + aiStr + '</td>' +
                '<td>' + prop.Ei + '</td>' +
                '<td>' + prop.Gi + '</td>' +
                '<td>' + eiStr + '</td>';
            tbody.appendChild(tr);
        });
    }

    function formatNumber(num) {
        return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function showError(msg) {
        errorAlert.textContent = msg;
        errorAlert.classList.remove('d-none');
    }

    function hideError() {
        errorAlert.classList.add('d-none');
        errorAlert.textContent = '';
    }

    function hideResults() {
        resultShear.classList.remove('active');
        resultGamma.classList.remove('active');
    }
});
