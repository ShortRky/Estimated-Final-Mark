// Weighted Average Calculator
let assignments = [];

// Render KaTeX formulas
function renderFormulas() {
    // Weighted average formula: \bar{x} = \frac{\sum_{i=1}^{n} w_i \cdot x_i}{\sum_{i=1}^{n} w_i}
    katex.render(
        "\\bar{x} = \\frac{\\sum_{i=1}^{n} w_i \\cdot x_i}{\\sum_{i=1}^{n} w_i}",
        document.getElementById('katex-formula'),
        { throwOnError: false }
    );

    // Final exam target formula: E = \\frac{T - C \\cdot (1 - W)}{W}
    katex.render(
        "E = \\frac{T - C \\cdot (1 - W)}{W}",
        document.getElementById('katex-exam-formula'),
        { throwOnError: false }
    );
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderFormulas();
    setupEventListeners();
    setupAutoSync();
});

function setupEventListeners() {
    // Assignment form
    document.getElementById('assignment-form').addEventListener('submit', (e) => {
        e.preventDefault();
        addAssignment();
    });

    // Exam form
    document.getElementById('exam-form').addEventListener('submit', (e) => {
        e.preventDefault();
        calculateRequiredScore();
    });
}

function setupAutoSync() {
    const currentAverageInput = document.getElementById('current-average-input');
    const currentAverageDisplay = document.getElementById('current-average');
    
    // Add a button to sync the current average
    const syncBtn = document.createElement('button');
    syncBtn.type = 'button';
    syncBtn.className = 'sync-btn';
    syncBtn.textContent = 'Use Current Average';
    syncBtn.style.marginTop = '0.5rem';
    syncBtn.style.padding = '0.5rem 1rem';
    syncBtn.style.background = 'var(--bg-input)';
    syncBtn.style.border = '1px solid var(--border)';
    syncBtn.style.borderRadius = '0.5rem';
    syncBtn.style.color = 'var(--text-primary)';
    syncBtn.style.cursor = 'pointer';
    syncBtn.style.fontSize = '0.875rem';
    
    syncBtn.addEventListener('click', () => {
        const avgText = currentAverageDisplay.textContent;
        if (avgText !== '0%') {
            currentAverageInput.value = parseFloat(avgText);
            showToast('Current average synced!');
        }
    });
    
    const examForm = document.getElementById('exam-form');
    examForm.appendChild(syncBtn);
}

function addAssignment() {
    const nameInput = document.getElementById('assignment-name');
    const markInput = document.getElementById('mark-achieved');
    const weightInput = document.getElementById('weight');

    const name = nameInput.value.trim();
    const mark = parseFloat(markInput.value);
    const weight = parseFloat(weightInput.value);

    // Validation
    if (!name || isNaN(mark) || isNaN(weight)) {
        showToast('Please fill in all fields correctly');
        return;
    }

    if (mark < 0 || mark > 100) {
        showToast('Mark must be between 0 and 100');
        return;
    }

    if (weight <= 0) {
        showToast('Weight must be greater than 0');
        return;
    }

    // Check total weight
    const totalWeight = assignments.reduce((sum, a) => sum + a.weight, 0) + weight;
    if (totalWeight > 100) {
        showToast('Total weight cannot exceed 100%');
        return;
    }

    // Add assignment
    const assignment = {
        id: Date.now(),
        name,
        mark,
        weight
    };

    assignments.push(assignment);
    renderAssignments();
    calculateAverage();
    updateWeightProgress();

    // Reset form
    nameInput.value = '';
    markInput.value = '';
    weightInput.value = '';
    nameInput.focus();
}

function renderAssignments() {
    const list = document.getElementById('assignments-list');
    
    if (assignments.length === 0) {
        list.innerHTML = '<p class="empty-message">No assignments added yet</p>';
        return;
    }

    list.innerHTML = assignments.map(a => `
        <div class="assignment-item" data-id="${a.id}">
            <div class="assignment-info">
                <div class="assignment-name">${a.name}</div>
                <div class="assignment-details">Mark: ${a.mark}% | Weight: ${a.weight}%</div>
            </div>
            <div class="assignment-score">${(a.mark * a.weight / 100).toFixed(1)}%</div>
            <button class="delete-btn" onclick="deleteAssignment(${a.id})">×</button>
        </div>
    `).join('');
}

function deleteAssignment(id) {
    assignments = assignments.filter(a => a.id !== id);
    renderAssignments();
    calculateAverage();
    updateWeightProgress();
}

function calculateAverage() {
    if (assignments.length === 0) {
        document.getElementById('current-average').textContent = '0%';
        return;
    }

    const totalWeighted = assignments.reduce((sum, a) => sum + (a.mark * a.weight), 0);
    const totalWeight = assignments.reduce((sum, a) => sum + a.weight, 0);
    
    const average = totalWeight > 0 ? totalWeighted / totalWeight : 0;
    document.getElementById('current-average').textContent = `${average.toFixed(1)}%`;
}

function updateWeightProgress() {
    const totalWeight = assignments.reduce((sum, a) => sum + a.weight, 0);
    const progressContainer = document.querySelector('.weight-progress');
    
    if (!progressContainer) {
        const resultDisplay = document.getElementById('average-result');
        const progressHTML = `
            <div class="weight-progress">
                <div class="weight-progress-fill" style="width: ${totalWeight}%"></div>
            </div>
            <p class="weight-warning">${totalWeight < 100 ? `Remaining weight: ${(100 - totalWeight).toFixed(1)}%` : 'All weights allocated!'}</p>
        `;
        resultDisplay.insertAdjacentHTML('beforeend', progressHTML);
    } else {
        const fill = progressContainer.querySelector('.weight-progress-fill');
        const warning = document.querySelector('.weight-warning');
        fill.style.width = `${totalWeight}%`;
        warning.textContent = totalWeight < 100 ? `Remaining weight: ${(100 - totalWeight).toFixed(1)}%` : 'All weights allocated!';
    }
}

function calculateRequiredScore() {
    const currentAvg = parseFloat(document.getElementById('current-average-input').value);
    const targetGrade = parseFloat(document.getElementById('target-grade').value);
    const examWeight = parseFloat(document.getElementById('final-exam-weight').value);

    // Validation
    if (isNaN(currentAvg) || isNaN(targetGrade) || isNaN(examWeight)) {
        showToast('Please fill in all fields correctly');
        return;
    }

    if (currentAvg < 0 || currentAvg > 100) {
        showToast('Current average must be between 0 and 100');
        return;
    }

    if (targetGrade < 0 || targetGrade > 100) {
        showToast('Target grade must be between 0 and 100');
        return;
    }

    if (examWeight <= 0 || examWeight > 100) {
        showToast('Final exam weight must be between 0 and 100');
        return;
    }

    // Formula: E = (T - C * (1 - W)) / W
    // Where: E = required exam score, T = target grade, C = current average, W = exam weight (as decimal)
    const W = examWeight / 100;
    const requiredScore = (targetGrade - currentAvg * (1 - W)) / W;

    const resultElement = document.getElementById('required-score');
    
    if (requiredScore > 100) {
        resultElement.textContent = 'Impossible!';
        resultElement.style.color = 'var(--danger)';
        showToast('Target grade is not achievable with current average');
    } else if (requiredScore < 0) {
        resultElement.textContent = '0% (Already achieved!)';
        resultElement.style.color = 'var(--success)';
    } else {
        resultElement.textContent = `${requiredScore.toFixed(1)}%`;
        resultElement.style.color = 'white';
    }
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}