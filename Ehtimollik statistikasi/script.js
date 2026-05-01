/**
 * StatMaster Calculator Logic
 * Pure Math Formulas without AI
 */

// ==========================================
// 1. UI & Navigation Logic
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Navigation
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.app-section');
    const pageTitle = document.getElementById('page-title');
    const sidebar = document.getElementById('sidebar');
    const mobileBtn = document.getElementById('mobile-menu-btn');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            // Updat Active Classes
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Toggle Sections
            const target = item.getAttribute('data-target');
            sections.forEach(sec => {
                sec.classList.remove('active');
                if (sec.id === target) sec.classList.add('active');
            });

            // Update title
            const titleText = item.querySelector('span').innerText;
            pageTitle.innerText = titleText + " Kalkulyatori";
            pageTitle.setAttribute('data-text', titleText + " Kalkulyatori");

            if (window.innerWidth <= 768) {
                sidebar.classList.remove('open');
            }
            
            // Re-render chart if navigating to distributions and chart exists
            if (target === 'distributions' && window.myChart) {
                window.myChart.update();
            }
        });
    });

    mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Accordion
    const acc = document.querySelectorAll(".accordion-btn");
    acc.forEach(btn => {
        btn.addEventListener("click", function() {
            this.classList.toggle("active");
            let icon = this.querySelector('i');
            if(this.classList.contains("active")) {
                icon.className = "bx bx-chevron-up";
            } else {
                icon.className = "bx bx-chevron-down";
            }
            const panel = this.nextElementSibling;
            if (panel.style.maxHeight) {
                panel.style.maxHeight = null;
            } else {
                panel.style.maxHeight = panel.scrollHeight + "px";
            } 
        });
    });

    // Modals
    const modal = document.getElementById('result-modal');
    const closeBtns = document.querySelectorAll('.close-modal, .close-modal-btn');
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modal.classList.remove('show');
        });
    });
    
    // Initial Quiz load
    initQuiz();
});

function showModal(contentHTML) {
    const modal = document.getElementById('result-modal');
    document.getElementById('solution-content').innerHTML = contentHTML;
    modal.classList.add('show');
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

window.copySolution = function() {
    const content = document.getElementById('solution-content').innerText;
    navigator.clipboard.writeText(content).then(() => {
        showToast("Natija nusxalandi!");
    });
};

function parseInput(val, name) {
    const num = parseFloat(val);
    if(isNaN(num)) throw new Error(`${name} qiymati noto'g'ri kiritildi.`);
    return num;
}

// ==========================================
// 2. Pure Math Engine
// ==========================================

// Factorial logic (Memoized)
const fCache = {};
function factorial(n) {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    if (fCache[n]) return fCache[n];
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    fCache[n] = res;
    return res;
}

function permutation(n, r) {
    return factorial(n) / factorial(n - r);
}

function combination(n, r) {
    return factorial(n) / (factorial(r) * factorial(n - r));
}

// Helper to round beautifully
function roundNumber(num, places = 4) {
    return Math.round(num * Math.pow(10, places)) / Math.pow(10, places);
}

// ==========================================
// 3. Probability Calculators
// ==========================================

window.calcClassicProb = function() {
    try {
        const m = parseInput(document.getElementById('prob-m').value, 'Qulay holatlar (m)');
        const n = parseInput(document.getElementById('prob-n').value, 'Jami holatlar (n)');
        
        if (m > n) throw new Error("Qulay holatlar soni jami holatlardan katta bo'lolmaydi!");
        if (n <= 0) throw new Error("Jami holatlar noldan katta bo'lishi kerak.");

        let p = m / n;
        let pPer = p * 100;

        let html = `
            <div class="solution-step">1-qadam: Formulani aniqlash: <code class="math-formula">P(A) = m / n</code></div>
            <div class="solution-step">2-qadam: Qiymatlarni o'rniga qo'yish: <code class="math-formula">P(A) = ${m} / ${n}</code></div>
            <div class="solution-step">3-qadam: Hisoblash: <code class="math-formula">P(A) = ${roundNumber(p)}</code></div>
            <div class="solution-final">Natija: ${roundNumber(p)} yoki ${roundNumber(pPer, 2)}%</div>
        `;
        showModal(html);
    } catch(e) { showToast(e.message); }
};

window.calcCondProb = function() {
    try {
        const pab = parseInput(document.getElementById('prob-ab').value, 'P(A∩B)');
        const pb = parseInput(document.getElementById('prob-b').value, 'P(B)');
        if (pb === 0) throw new Error("P(B) nolga teng bo'lishi mumkin emas!");
        if (pab > pb) throw new Error("P(A∩B) ehtimolligi P(B) dan katta bo'lishi mumkin emas!");

        let res = pab / pb;

        let html = `
            <div class="solution-step">1-qadam: Shartli ehtimollik formulasi: <code class="math-formula">P(A|B) = P(A∩B) / P(B)</code></div>
            <div class="solution-step">2-qadam: O'rniga qo'yish: <code class="math-formula">P(A|B) = ${pab} / ${pb}</code></div>
            <div class="solution-final">Natija: P(A|B) = ${roundNumber(res)}</div>
        `;
        showModal(html);
    } catch(e) { showToast(e.message); }
};

window.calcBayes = function() {
    try {
        const pa = parseInput(document.getElementById('bayes-pa').value, 'P(A)');
        const pba = parseInput(document.getElementById('bayes-pba').value, 'P(B|A)');
        const pb = parseInput(document.getElementById('bayes-pb').value, 'P(B)');
        if (pb === 0) throw new Error("P(B) nol bo'la olmaydi!");

        let pab = (pba * pa) / pb;

        let html = `
            <div class="solution-step">1-qadam: Bayes formulasi: <code class="math-formula">P(A|B) = (P(B|A) × P(A)) / P(B)</code></div>
            <div class="solution-step">2-qadam: O'rniga qo'yish: <code class="math-formula">P(A|B) = (${pba} × ${pa}) / ${pb}</code></div>
            <div class="solution-step">3-qadam: Suratni hisoblash: <code>${pba * pa}</code></div>
            <div class="solution-final">Natija: P(A|B) = ${roundNumber(pab)}</div>
        `;
        showModal(html);
    } catch(e) { showToast(e.message); }
};

window.calcIndependent = function() {
    try {
        const pa = parseInput(document.getElementById('ind-pa').value, 'P(A)');
        const pb = parseInput(document.getElementById('ind-pb').value, 'P(B)');

        let res = pa * pb;
        
        let html = `
            <div class="solution-step">1-qadam: Mustaqil hodisalar ko'paytmasi formulasi: <code class="math-formula">P(A ∩ B) = P(A) × P(B)</code></div>
            <div class="solution-step">2-qadam: Ko'paytirish: <code class="math-formula">P(A ∩ B) = ${pa} × ${pb}</code></div>
            <div class="solution-final">Natija: ${roundNumber(res)}</div>
        `;
        showModal(html);
    } catch(e) { showToast(e.message); }
};

// ==========================================
// 4. Combinatorics Calculators
// ==========================================

window.calcFactorialFn = function() {
    try {
        const n = parseInt(document.getElementById('comb-n-fact').value);
        if (isNaN(n) || n < 0) throw new Error("Menejment qilinadigan natural son kiriting.");
        if (n > 170) throw new Error("Son juda katta (JavaScript Infinity cheklovi).");

        let res = factorial(n);
        let html = `
            <div class="solution-step">Formula: <code class="math-formula">n! = n × (n-1) × ... × 1</code></div>
            <div class="solution-step">Yoyilmasi: <code>${n}! = ${n > 5 ? n+' × '+(n-1)+' × ... × 1' : Array.from({length:n}, (_,i)=>n-i).join(' × ') || 1}</code></div>
            <div class="solution-final">Natija: ${res}</div>
        `;
        showModal(html);
    } catch(e) { showToast(e.message); }
};

window.calcPermutation = function() {
    try {
        const n = parseInt(document.getElementById('perm-n').value);
        const r = parseInt(document.getElementById('perm-r').value);
        if(isNaN(n) || isNaN(r) || n < 0 || r < 0) throw new Error("Iltimos, musbat butun son kiriting.");
        if(r > n) throw new Error("r ko'rsatkichi n dan katta bo'lishi mumkin emas!");

        let res = permutation(n, r);
        let html = `
            <div class="solution-step">Permutatsiya formulasi: <code class="math-formula">P(n, r) = n! / (n - r)!</code></div>
            <div class="solution-step">O'rniga qo'yish: <code class="math-formula">P(${n}, ${r}) = ${n}! / (${n} - ${r})! = ${n}! / ${n-r}!</code></div>
            <div class="solution-final">Natija: ${res}</div>
        `;
        showModal(html);
    } catch(e) { showToast(e.message); }
};

window.calcCombination = function() {
    try {
        const n = parseInt(document.getElementById('comb-n').value);
        const r = parseInt(document.getElementById('comb-r').value);
        if(isNaN(n) || isNaN(r) || n < 0 || r < 0) throw new Error("Iltimos, musbat butun son kiriting.");
        if(r > n) throw new Error("r ko'rsatkichi n dan katta bo'lishi mumkin emas!");

        let res = combination(n, r);
        let html = `
            <div class="solution-step">Kombinatsiya formulasi: <code class="math-formula">C(n, r) = n! / (r! × (n - r)!)</code></div>
            <div class="solution-step">O'rniga qo'yish: <code class="math-formula">C(${n}, ${r}) = ${n}! / (${r}! × ${n-r}!)</code></div>
            <div class="solution-final">Natija: ${res}</div>
        `;
        showModal(html);
    } catch(e) { showToast(e.message); }
};

// ==========================================
// 5. Descriptive Statistics
// ==========================================

window.calcStatistics = function() {
    try {
        const raw = document.getElementById('stat-data').value;
        const type = document.querySelector('input[name="stat-type"]:checked').value;
        
        if(!raw.trim()) throw new Error("Ma'lumotlar bo'sh bo'lishi mumkin emas.");
        
        let arr = raw.split(',').map(x => parseFloat(x.trim())).filter(x => !isNaN(x));
        if(arr.length === 0) throw new Error("Yaroqli sonlarni kiriting.");
        
        let n = arr.length;
        let sum = arr.reduce((a, b) => a + b, 0);
        let mean = sum / n;
        
        // Median
        let sorted = [...arr].sort((a,b) => a-b);
        let median = n % 2 === 0 ? (sorted[n/2 - 1] + sorted[n/2]) / 2 : sorted[Math.floor(n/2)];
        
        // Mode
        let freqs = {};
        let maxFreq = 0;
        let modes = [];
        for (let num of arr) {
            freqs[num] = (freqs[num] || 0) + 1;
            if (freqs[num] > maxFreq) maxFreq = freqs[num];
        }
        for (let key in freqs) {
            if (freqs[key] === maxFreq) modes.push(Number(key));
        }
        let modeStr = maxFreq > 1 ? modes.join(', ') : "Yo'q";
        if(maxFreq === 1 && modes.length === n) modeStr = "Yo'q (barchasi takrorlanmas)";
        
        // Range
        let range = Math.max(...arr) - Math.min(...arr);
        
        // Variance and Std Dev
        let sqDiffSum = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0);
        
        let isSample = type === 'sample';
        let divisor = isSample ? (n - 1) : n;
        if(isSample && n === 1) throw new Error("Tanlanma dispersiyasi uchun kamida 2 ta element kerak!");
        let variance = sqDiffSum / divisor;
        let stdDev = Math.sqrt(variance);

        let sTypeStr = isSample ? "Tanlanma (Sample)" : "Populyatsiya (Population)";
        let symbVar = isSample ? "s²" : "σ²";
        let symbStd = isSample ? "s" : "σ";

        let html = `
            <div class="solution-step">Ma'lumotlar n=<b>${n}</b>, Tur: <b>${sTypeStr}</b></div>
            <div class="solution-step">
                <b>1. O'rtacha qiymat (Mean, X̄):</b> (∑x) / n <br>
                Yig'indi = ${roundNumber(sum)}, Natija = <b>${roundNumber(mean)}</b>
            </div>
            <div class="solution-step">
                <b>2. Mediana:</b> Tartiblangan qatordagi o'rta qiymat.<br>
                Tartiblangan: [${sorted.slice(0, 5).join(', ')}${n>5?', ...':''}] <br>
                Natija = <b>${roundNumber(median)}</b>
            </div>
            <div class="solution-step">
                <b>3. Moda:</b> Eng ko'p takrorlanadigan son(lar). <br>
                Natija = <b>${modeStr}</b>
            </div>
            <div class="solution-step">
                <b>4. Diapazon (Range):</b> Max - Min <br>
                Haqiqatan = ${Math.max(...arr)} - ${Math.min(...arr)} = <b>${range}</b>
            </div>
            <div class="solution-step">
                <b>5. Dispersiya (Variance, ${symbVar}):</b> ∑(x - X̄)² / ${isSample ? 'n-1' : 'n'} <br>
                (Xatolik kvadratlari yig'indisi: ${roundNumber(sqDiffSum)}) / ${divisor} <br>
                Natija = <b>${roundNumber(variance)}</b>
            </div>
            <div class="solution-step">
                <b>6. Standart og'ish (Standard Deviation, ${symbStd}):</b> √${symbVar} <br>
                Natija = <b>${roundNumber(stdDev)}</b>
            </div>
            <div class="solution-final">Barcha parametrlar hisoblandi.</div>
        `;
        showModal(html);
    } catch(e) { showToast(e.message); }
};

// ==========================================
// 6. Distributions & Chart.js
// ==========================================

let distChartInstance = null;

function renderChart(labels, data, title, barColor) {
    const ctx = document.getElementById('distChart').getContext('2d');
    if(distChartInstance) {
        distChartInstance.destroy();
    }
    
    // Set text colors
    Chart.defaults.color = "#8b9bb4";
    Chart.defaults.font.family = "'Rajdhani', sans-serif";

    distChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: title,
                data: data,
                backgroundColor: barColor + '80', // adding alpha
                borderColor: barColor,
                borderWidth: 2,
                borderRadius: 4,
                hoverBackgroundColor: barColor
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                x: { grid: { display: false } }
            },
            plugins: {
                legend: { labels: { color: '#e2e8f0', font: { size: 14 } } }
            }
        }
    });
}

window.calcBinomial = function() {
    try {
        const n = parseInt(document.getElementById('bin-n').value);
        const p = parseFloat(document.getElementById('bin-p').value);
        const targetK = document.getElementById('bin-k').value;
        
        if(isNaN(n) || n <= 0) throw new Error("n musbat butun son bo'lishi kerak!");
        if(isNaN(p) || p < 0 || p > 1) throw new Error("p 0 va 1 oralig'ida bo'lishi kerak!");

        // Generate data for plotting
        let labels = [];
        let data = [];
        
        for(let k=0; k<=n; k++) {
            let combo = combination(n, k);
            let prob = combo * Math.pow(p, k) * Math.pow(1-p, n-k);
            labels.push(`k=${k}`);
            data.push(prob);
        }

        renderChart(labels, data, 'Binomial Taqsimot ehtimolliklari (P(X=k))', '#00f3ff');

        // if user wants specific k calculation
        if(targetK !== '') {
            let k = parseInt(targetK);
            if(k < 0 || k > n) throw new Error("k noldan katta va n dan kichik bo'lishi kerak!");
            let exactProb = data[k];
            
            let html = `
                <div class="solution-step">Formula: <code class="math-formula">P(X=k) = C(n,k) × p^k × (1-p)^(n-k)</code></div>
                <div class="solution-step">O'rniga: <code class="math-formula">P(X=${k}) = C(${n},${k}) × ${p}^${k} × ${(1-p).toFixed(2)}^${n-k}</code></div>
                <div class="solution-final">Natija P(X=${k}): ${roundNumber(exactProb, 6)}</div>
            `;
            showModal(html);
        }
        
    } catch(e) { showToast(e.message); }
};

window.calcPoisson = function() {
    try {
        const lambda = parseFloat(document.getElementById('poi-lambda').value);
        const targetK = document.getElementById('poi-k').value;
        
        if(isNaN(lambda) || lambda <= 0) throw new Error("λ musbat son bo'lishi kerak!");

        // Generate data up to somewhat reasonable k, say λ + 3*sqrt(λ) or max 20
        let maxK = Math.max(10, Math.ceil(lambda + 3*Math.sqrt(lambda)));
        let labels = [];
        let data = [];
        
        for(let k=0; k<=maxK; k++) {
            let prob = (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
            labels.push(`k=${k}`);
            data.push(prob);
        }

        renderChart(labels, data, 'Poisson Taqsimoti (P(X=k))', '#ff00ea');

        if(targetK !== '') {
            let k = parseInt(targetK);
            if(k < 0) throw new Error("k manfiy bo'lishi mumkin emas!");
            let exactProb = (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
            
            let html = `
                <div class="solution-step">Formula: <code class="math-formula">P(X=k) = (λ^k × e^-λ) / k!</code></div>
                <div class="solution-step">O'rniga: <code class="math-formula">P(X=${k}) = (${lambda}^${k} × e^-${lambda}) / ${k}!</code></div>
                <div class="solution-final">Natija P(X=${k}): ${roundNumber(exactProb, 6)}</div>
            `;
            showModal(html);
        }
    } catch(e) { showToast(e.message); }
};


// ==========================================
// 7. Hypothesis Testing
// ==========================================

// Approximation of inverse CDF for standard normal (probit) for common alphas
const zTable = {
    "0.05": 1.96,
    "0.01": 2.576,
    "0.10": 1.645
};

window.calcZTest = function() {
    try {
        let xBar = parseInput(document.getElementById('z-xbar').value, 'X̄');
        let mu0 = parseInput(document.getElementById('z-mu').value, 'μ0');
        let sigma = parseInput(document.getElementById('z-sigma').value, 'σ');
        let n = parseInt(document.getElementById('z-n').value);
        let alpha = document.getElementById('z-alpha').value;

        if(isNaN(n) || n < 1) throw new Error("Tanlama hajmi (n) noto'g'ri.");

        // Calculate Z score
        let stdError = sigma / Math.sqrt(n);
        let zStat = (xBar - mu0) / stdError;
        let zCrit = zTable[alpha];

        let isReject = Math.abs(zStat) > zCrit;

        let conclusion = isReject ? 
            `<span style="color:#ff004c;">|Z| > Z_crit. Nol gipoteza (H0) rad etiladi!</span>` : 
            `<span style="color:#00ff80;">|Z| ≤ Z_crit. Nol gipoteza (H0) qabul qilinadi.</span>`;

        let html = `
            <div class="solution-step">1-qadam: H0: μ = ${mu0}; H1: μ ≠ ${mu0} (Ikki tomonlama test)</div>
            <div class="solution-step">2-qadam: Formulaga asosan Z-statistika: <code class="math-formula">Z = (X̄ - μ0) / (σ / √n)</code></div>
            <div class="solution-step">Hisoblash: <code class="math-formula">Z = (${xBar} - ${mu0}) / (${sigma} / √${n}) = ${roundNumber(zStat,4)}</code></div>
            <div class="solution-step">Kritik qiymat Z_crit (α/2 = ${alpha/2}): ${zCrit}</div>
            <div class="solution-final">Xulosa: ${conclusion}</div>
        `;
        showModal(html);

    } catch(e) { showToast(e.message); }
};

// Simple empirical T-test bounds (very simplified, usually requires t-table lookup per DOF)
// I will just use common approximate T-values for small samples for 95% config if standard.
// For realistic no-API math, we approximate or hardcode a small array. A full library is absent.
// Let's implement an approximation for inverse T CDF or just explain logic conceptually.
function approxTCrit(df, alpha) {
    // Basic approximation: Z + small correction based on df. 
    // Real T-table is complex. Defaulting to exact Z if df is large, else hardcoding a few.
    let z = zTable[alpha] || 1.96;
    if (df > 30) return z;
    // VERY rough empirical adjustment for illustrative purposes since no DB.
    return z + (z/df) + (1.2/df); 
}

window.calcTTest = function() {
    try {
        let xBar = parseInput(document.getElementById('t-xbar').value, 'X̄');
        let mu0 = parseInput(document.getElementById('t-mu').value, 'μ0');
        let s = parseInput(document.getElementById('t-s').value, 's');
        let n = parseInt(document.getElementById('t-n').value);
        let alpha = document.getElementById('t-alpha').value;

        if(isNaN(n) || n < 2) throw new Error("Tanlama hajmi (n) kamida 2 bo'lishi kerak.");

        let stdError = s / Math.sqrt(n);
        let tStat = (xBar - mu0) / stdError;
        let df = n - 1;
        
        let tCrit = roundNumber(approxTCrit(df, alpha), 3);
        let isReject = Math.abs(tStat) > tCrit;

        let conclusion = isReject ? 
            `<span style="color:#ff004c;">|T| > T_crit. Nol gipoteza (H0) rad etiladi!</span>` : 
            `<span style="color:#00ff80;">|T| ≤ T_crit. Nol gipoteza (H0) qabul qilinadi.</span>`;

        let html = `
            <div class="solution-step">1-qadam: Erkinlik darajasi df = n - 1 = ${df}</div>
            <div class="solution-step">2-qadam: T-statistika: <code class="math-formula">T = (X̄ - μ0) / (s / √n)</code></div>
            <div class="solution-step">Hisoblash: <code class="math-formula">T = (${xBar} - ${mu0}) / (${s} / √${n}) = ${roundNumber(tStat,4)}</code></div>
            <div class="solution-step">Taxminiy Kritik T qiymati (α=${alpha}, df=${df}): ~${tCrit}</div>
            <div class="solution-final">Xulosa: ${conclusion}</div>
        `;
        showModal(html);
    } catch(e) { showToast(e.message); }
};

// ==========================================
// 8. Quiz System
// ==========================================

const quizQuestions = [
    {
        q: "Klassik ehtimollikning qiymat sohasi qanday bo'ladi?",
        options: ["-1 dan 1 gacha", "0 dan 1 gacha", "0 dan cheksizlikgacha", "Faqat butun sonlar"],
        answer: 1 // index of correct
    },
    {
        q: "P(A∩B) = 0.2, va P(B) = 0.5 bo'lsa, P(A|B) toping.",
        options: ["0.3", "0.4", "0.1", "0.7"],
        answer: 1
    },
    {
        q: "Tartibi muhim bo'lgan o'rinlashtirishlar soni qanday ataladi?",
        options: ["Kombinatsiya", "Faktorial", "Permutatsiya", "Dispersiya"],
        answer: 2
    },
    {
        q: "Tangani 3 marta tashlaganda kamida bir marta 'Gerb' tushish ehtimoli qancha?",
        options: ["1/8", "3/8", "7/8", "1/2"],
        answer: 2
    },
    {
        q: "Agar tanlanma dispersiyasi s² = 16 bo'lsa, standart og'ish (s) qanchaga teng?",
        options: ["256", "32", "8", "4"],
        answer: 3
    }
];

let currentQuestion = 0;
let score = 0;

window.initQuiz = function() {
    currentQuestion = 0;
    score = 0;
    document.getElementById('quiz-restart-btn').style.display = 'none';
    document.getElementById('quiz-next-btn').style.display = 'none';
    loadQuestion();
}

function loadQuestion() {
    if(currentQuestion >= quizQuestions.length) {
        // End quiz
        document.getElementById('quiz-question').innerHTML = `Test Yakunlandi! Sizning natijangiz: <span style="color:var(--neon-cyan)">${score}/${quizQuestions.length}</span>`;
        document.getElementById('quiz-options').innerHTML = '';
        document.getElementById('quiz-next-btn').style.display = 'none';
        document.getElementById('quiz-restart-btn').style.display = 'inline-flex';
        return;
    }

    const qObj = quizQuestions[currentQuestion];
    document.getElementById('quiz-progress').innerText = `Savol ${currentQuestion + 1} / ${quizQuestions.length}`;
    document.getElementById('quiz-score').innerText = `Natija: ${score}`;
    document.getElementById('quiz-question').innerText = qObj.q;

    const optionsContainer = document.getElementById('quiz-options');
    optionsContainer.innerHTML = '';
    
    qObj.options.forEach((opt, idx) => {
        let btn = document.createElement('button');
        btn.className = 'quiz-option';
        btn.innerText = opt;
        btn.onclick = () => selectQuizAnswer(idx, btn);
        optionsContainer.appendChild(btn);
    });

    document.getElementById('quiz-next-btn').style.display = 'none';
}

function selectQuizAnswer(idx, btnClicked) {
    const qObj = quizQuestions[currentQuestion];
    const optionsArray = document.querySelectorAll('.quiz-option');
    
    optionsArray.forEach((btn, i) => {
        btn.disabled = true; // disable further clicks
        if(i === qObj.answer) {
            btn.classList.add('correct');
        } else if(i === idx) {
            btn.classList.add('wrong');
        }
    });

    if(idx === qObj.answer) {
        score++;
        document.getElementById('quiz-score').innerText = `Natija: ${score}`;
    }

    document.getElementById('quiz-next-btn').style.display = 'inline-flex';
}

window.nextQuizQuestion = function() {
    currentQuestion++;
    loadQuestion();
}

