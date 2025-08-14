
const state = {
  files: {
    'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Website</title>
</head>
<body>
    <h1>Welcome to my website!</h1>
    <p>This is a sample HTML file.</p>
    <div id="content"></div>
</body>
</html>`,
    'style.css': `/* Sample CSS */
body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
    background-color: #f0f0f0;
}

h1 {
    color: #333;
    text-align: center;
}

p {
    font-size: 16px;
    line-height: 1.5;
}`,
    'app.js': `// Sample JavaScript with potential vulnerabilities
console.log("Hello, World!");

// XSS Vulnerability Example
function updateContent(userInput) {
    document.getElementById("content").innerHTML = userInput;
}

// Code Injection Example
function executeCode(code) {
    eval(code);
}

// Insecure data handling
localStorage.setItem("password", "admin123");

// Event listener
document.addEventListener("DOMContentLoaded", function() {
    console.log("DOM loaded");
    updateContent("<script>alert('XSS')</script>");
});`
  },
  activeFile: 'index.html',
  activeNav: 'code',
  ui: {
    animations: true,
    achievements: []
  },
  vulnerabilities: [],
  fixes: [],
  stats: {
    linesOfCode: 0,
    securityScore: 100,
    vulnerabilitiesFound: 0,
    fixesApplied: 0
  },
  editor: {
    lineNumbers: true,
    currentLine: 1,
    cursorPosition: { line: 1, column: 1 }
  }
};

// Animation & UI Effects
const effects = {
  showNotification: (message, type = 'success') => {
    const overlay = document.getElementById('success-overlay');
    const messageEl = document.getElementById('success-message');
    const iconEl = overlay.querySelector('.notification-icon');
    
    if (!overlay || !messageEl || !iconEl) return;

    messageEl.textContent = message;
    
    // Customize for different notification types if needed
    if (type === 'success') {
        iconEl.textContent = '✅';
        overlay.style.backgroundColor = 'var(--color-accent-success)';
        overlay.style.boxShadow = '0 0 15px var(--color-accent-success)';
    } else { // 'error' type
        iconEl.textContent = '⚠️';
        overlay.style.backgroundColor = 'var(--color-accent-secondary)';
        overlay.style.boxShadow = '0 0 15px var(--color-accent-secondary)';
    }

    overlay.classList.remove('hidden');

    // Auto-hide after 3 seconds
    setTimeout(() => {
      overlay.classList.add('hidden');
    }, 3000);
  }
};

// OWASP Vulnerability Analyzer (Logic remains the same)
const owaspAnalyzer = {
  vulnerabilityPatterns: [
    { id: 'A03', name: 'Injection', patterns: [ { regex: /\.innerHTML\s*[=]/gi, severity: 'critical', description: 'XSS injection vulnerability through DOM manipulation', cwe: 'CWE-79' }, { regex: /eval\s*\(/gi, severity: 'critical', description: 'Code injection vulnerability detected', cwe: 'CWE-94' } ] },
    { id: 'A02', name: 'Cryptographic Failures', patterns: [ { regex: /localStorage\.setItem\s*\(\s*['"]password/gi, severity: 'critical', description: 'Hardcoded credentials in localStorage', cwe: 'CWE-798' } ] },
    { id: 'A05', name: 'Security Misconfiguration', patterns: [ { regex: /console\.log\s*\(/gi, severity: 'low', description: 'Debug information exposure in production', cwe: 'CWE-489' } ] }
  ],
  scanForVulnerabilities: (files) => {
    const vulnerabilities = [];
    let totalLines = 0;
    Object.entries(files).forEach(([fileName, content]) => {
      const lines = content.split('\n');
      totalLines += lines.length;
      lines.forEach((line, index) => {
        owaspAnalyzer.vulnerabilityPatterns.forEach(category => {
          category.patterns.forEach(pattern => {
            if (line.match(pattern.regex)) {
              vulnerabilities.push({
                file: fileName,
                line: index + 1,
                snippet: line.trim().substring(0, 80) + (line.trim().length > 80 ? '...' : ''),
                category: category.name,
                owaspId: category.id,
                type: pattern.description,
                severity: pattern.severity,
                cwe: pattern.cwe,
                recommendation: owaspAnalyzer.getRecommendation(category.id)
              });
            }
          });
        });
      });
    });
    state.stats.linesOfCode = totalLines;
    state.stats.vulnerabilitiesFound = vulnerabilities.length;
    state.stats.securityScore = Math.max(10, 100 - (vulnerabilities.length * 10));
    return vulnerabilities;
  },
  getRecommendation: (owaspId) => {
    const recommendations = {
      'A03': 'Use textContent instead of innerHTML, implement input validation.',
      'A02': 'Remove hardcoded credentials, use secure storage practices.',
      'A05': 'Remove debug information in production builds.'
    };
    return recommendations[owaspId] || 'Review security best practices.';
  }
};


// Core Application Logic
const core = {
  switchNav: (navId) => {
    if (state.activeNav === navId) return;

    document.querySelectorAll('.nav-button').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`nav-${navId}`)?.classList.add('active');

    document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));
    document.getElementById(`${navId}-section`)?.classList.add('active');
    
    state.activeNav = navId;
    core.updateAchievements(`navigation_${navId}`);
  },

  renderTabs: () => {
    const tabContainer = document.querySelector('.editor-tabs');
    if (!tabContainer) return;

    tabContainer.innerHTML = Object.keys(state.files).map(fileName => {
      const isActive = fileName === state.activeFile;
      const icon = core.getFileIcon(fileName);
      return `
        <button class="editor-tab ${isActive ? 'active' : ''}" data-file="${fileName}" role="tab" aria-selected="${isActive}">
          <span class="tab-icon">${icon}</span>
          <span class="tab-name" ondblclick="core.startRename('${fileName}')" title="Double-click to rename">${fileName}</span>
          <button class="tab-close-btn" data-file="${fileName}" title="Close file">×</button>
        </button>
      `;
    }).join('');
    core.attachTabListeners();
  },
  
  attachTabListeners: () => {
    document.querySelectorAll('.editor-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        if (e.target.classList.contains('tab-close-btn') || e.target.tagName === 'INPUT') return;
        core.switchFile(e.currentTarget.dataset.file);
      });
    });
    document.querySelectorAll('.tab-close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            core.deleteFile(e.currentTarget.dataset.file);
        });
    });
  },

  startRename: (fileKey) => {
    const currentName = fileKey;
    const newNameRaw = prompt("Enter new file name:", currentName);

    if (newNameRaw === null) {
        return; // User cancelled
    }

    const newName = newNameRaw.trim();

    // Validation
    if (!newName || newName === currentName) {
        return; // Empty or same name
    }
    if (state.files.hasOwnProperty(newName)) {
        effects.showNotification(`File "${newName}" already exists.`, 'error');
        return;
    }

    // Rename logic
    const content = state.files[currentName];
    delete state.files[currentName];
    state.files[newName] = content;

    if (state.activeFile === currentName) {
        state.activeFile = newName;
    }

    // Update UI
    core.renderTabs();
    core.updateStatusBar();
    effects.showNotification(`Renamed to "${newName}"`, 'success');
    core.updateAchievements('file_renamed');
  },

  deleteFile: (fileKey) => {
    if (Object.keys(state.files).length <= 1) {
      effects.showNotification('Cannot delete the last file.', 'error');
      return;
    }
    if (confirm(`Are you sure you want to delete ${fileKey}?`)) {
      delete state.files[fileKey];
      if (state.activeFile === fileKey) {
        state.activeFile = Object.keys(state.files)[0];
        core.updateEditorContent();
      }
      core.renderTabs();
      effects.showNotification(`File "${fileKey}" deleted.`, 'success');
      core.updateAchievements('file_deleted');
    }
  },
  
  getFileIcon: (fileName) => {
      const ext = fileName.split('.').pop();
      if (ext === 'html') return '📄';
      if (ext === 'css') return '🎨';
      if (ext === 'js') return '⚡️';
      return '📝';
  },

  switchFile: (fileName) => {
    if (state.activeFile === fileName) return;
    const codeEditor = document.getElementById('code-textarea');
    if (state.activeFile && codeEditor) {
      state.files[state.activeFile] = codeEditor.value;
    }
    state.activeFile = fileName;
    core.updateEditorContent();
    core.renderTabs();
    core.updateStatusBar();
    core.updateAchievements('file_switch');
  },

  updateEditorContent: () => {
      const codeEditor = document.getElementById('code-textarea');
      if (codeEditor) {
          codeEditor.value = state.files[state.activeFile] || '';
          core.updateLineNumbers();
          codeEditor.focus();
      }
  },

  updateLineNumbers: () => {
    const codeEditor = document.getElementById('code-textarea');
    const lineNumbers = document.getElementById('line-numbers');
    if (!codeEditor || !lineNumbers) return;
    const lineCount = codeEditor.value.split('\n').length;
    lineNumbers.innerHTML = Array.from({ length: lineCount }, (_, i) => i + 1).join('<br>');
  },

  updateStatusBar: () => {
    const cursorPosEl = document.getElementById('cursor-position');
    const languageEl = document.getElementById('current-language');
    const codeEditor = document.getElementById('code-textarea');

    if (cursorPosEl && codeEditor) {
        const pos = codeEditor.selectionStart;
        const text = codeEditor.value.slice(0, pos);
        const lines = text.split('\n');
        const line = lines.length;
        const col = lines[lines.length - 1].length + 1;
        cursorPosEl.textContent = `Ln ${line}, Col ${col}`;
    }
    if (languageEl && state.activeFile) {
        const ext = state.activeFile.split('.').pop();
        languageEl.textContent = ext.toUpperCase();
    }
  },

  openPreviewInNewTab: () => {
    const codeEditor = document.getElementById('code-textarea');
    if (state.activeFile) {
        state.files[state.activeFile] = codeEditor.value;
    }
    
    let htmlContent = state.files['index.html'] || '';
    const cssContent = state.files['style.css'] || '';
    const jsContent = state.files['app.js'] || '';

    let previewHTML = htmlContent;
    if (cssContent) {
        previewHTML = previewHTML.replace('</head>', `<style>${cssContent}</style></head>`);
    }
    if (jsContent) {
        previewHTML = previewHTML.replace('</body>', `<script>${jsContent}</script></body>`);
    }

    const blob = new Blob([previewHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    URL.revokeObjectURL(url);
    effects.showNotification('Preview launched in new tab.', 'success');
    core.updateAchievements('preview_opened');
  },

  analyzeCode: () => {
    const analyzeBtn = document.getElementById('analyze-risks');
    if (!analyzeBtn) return;
    
    const codeEditor = document.getElementById('code-textarea');
    if (state.activeFile) {
        state.files[state.activeFile] = codeEditor.value;
    }

    core.showScanProgress();
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = `<span>Scanning...</span>`;

    setTimeout(() => {
      state.vulnerabilities = owaspAnalyzer.scanForVulnerabilities(state.files);
      core.renderVulnerabilityResults(state.vulnerabilities);

      analyzeBtn.disabled = false;
      analyzeBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 21L16.65 16.65" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Initiate Scan`;
      document.getElementById('scan-progress')?.classList.add('hidden');
      
      const applyFixesBtn = document.getElementById('apply-fixes');
      if(applyFixesBtn) {
          applyFixesBtn.disabled = state.vulnerabilities.length === 0;
          applyFixesBtn.classList.toggle('disabled', state.vulnerabilities.length === 0);
      }

      core.updateNavigationBadges();
      core.updateAchievements('analysis_complete');
      effects.showNotification(`Analysis complete. Found ${state.vulnerabilities.length} issues.`, 'success');
    }, 2500);
  },

  showScanProgress: () => {
    const progressEl = document.getElementById('scan-progress');
    const fillEl = document.getElementById('progress-fill');
    const textEl = document.getElementById('progress-text');
    if (!progressEl || !fillEl || !textEl) return;
    
    progressEl.classList.remove('hidden');
    let progress = 0;
    const interval = setInterval(() => {
        progress += 20;
        fillEl.style.width = `${progress}%`;
        if(progress >= 100) clearInterval(interval);
    }, 500);
  },

  renderVulnerabilityResults: (vulnerabilities) => {
    const resultsContainer = document.getElementById('risk-results');
    if (!resultsContainer) return;

    if (vulnerabilities.length === 0) {
        resultsContainer.innerHTML = `<div class="placeholder"><div class="placeholder-icon-large">✅</div><h3>System Secure</h3><p>No vulnerabilities detected.</p></div>`;
        return;
    }

    let html = `<div class="vulnerability-summary"><h3>⚠️ ${vulnerabilities.length} Threats Detected</h3></div>`;
    vulnerabilities.forEach(vuln => {
        html += `
            <div class="vulnerability-item">
                <div class="vuln-header">
                    <div>
                        <div class="vuln-title">${vuln.owaspId}: ${vuln.type}</div>
                        <div class="vuln-location">${vuln.file}:${vuln.line}</div>
                    </div>
                    <span class="vuln-severity ${vuln.severity}">${vuln.severity.toUpperCase()}</span>
                </div>
                <div class="vuln-code"><code>${vuln.snippet}</code></div>
                <div class="vuln-recommendation"><strong>Recommendation:</strong> ${vuln.recommendation}</div>
            </div>`;
    });
    resultsContainer.innerHTML = html;
  },
  
    addFile: (type) => {
        let newName = `new_file.${type}`;
        let counter = 1;
        while(state.files[newName]) {
            newName = `new_file_${counter}.${type}`;
            counter++;
        }
        
        const templates = {
            html: `<!DOCTYPE html>\n<html>\n<head>\n  <title>New Page</title>\n</head>\n<body>\n</body>\n</html>`,
            css: `/* New CSS File */`,
            js: `// New JavaScript File`
        };
        
        state.files[newName] = templates[type];
        state.activeFile = newName;
        
        core.renderTabs();
        core.updateEditorContent();
        core.hideModal('add-file-modal');
        effects.showNotification(`File "${newName}" created.`, 'success');
    },

    updateNavigationBadges: () => {
        const riskBadge = document.getElementById('risk-badge');
        if (riskBadge) {
            const count = state.vulnerabilities.length;
            if (count > 0) {
                riskBadge.textContent = count;
                riskBadge.classList.remove('hidden');
            } else {
                riskBadge.classList.add('hidden');
            }
        }
    },

    updateAchievements: (type) => {
        if (!state.ui.achievements.includes(type)) {
            state.ui.achievements.push(type);
            const countEl = document.getElementById('achievement-count');
            if (countEl) countEl.textContent = state.ui.achievements.length;
        }
    },

    showModal: (modalId) => {
        document.getElementById(modalId)?.classList.remove('hidden');
        document.getElementById(`${modalId}-overlay`)?.classList.remove('hidden');
    },

    hideModal: (modalId) => {
        document.getElementById(modalId)?.classList.add('hidden');
        document.getElementById(`${modalId}-overlay`)?.classList.add('hidden');
    }
};

// Event Listeners
const initEventListeners = () => {
    // Navigation
    document.querySelectorAll('.nav-button').forEach(btn => {
        btn.addEventListener('click', () => core.switchNav(btn.id.replace('nav-', '')));
    });

    // Editor
    const codeEditor = document.getElementById('code-textarea');
    if (codeEditor) {
        codeEditor.addEventListener('input', core.updateLineNumbers);
        codeEditor.addEventListener('keyup', core.updateStatusBar);
        codeEditor.addEventListener('click', core.updateStatusBar);
        codeEditor.addEventListener('scroll', () => {
            const lineNumbers = document.getElementById('line-numbers');
            if(lineNumbers) lineNumbers.scrollTop = codeEditor.scrollTop;
        });
    }

    // Controls
    document.getElementById('preview-code')?.addEventListener('click', core.openPreviewInNewTab);
    document.getElementById('analyze-risks')?.addEventListener('click', core.analyzeCode);
    document.getElementById('add-file')?.addEventListener('click', () => core.showModal('add-file-modal'));

    // Modal
    document.querySelectorAll('.modal-close-btn, .modal-overlay').forEach(el => {
        el.addEventListener('click', () => {
            const modal = el.closest('.modal');
            if (modal) {
                core.hideModal(modal.id);
            } else {
                // Fallback for clicking on the overlay directly
                core.hideModal('add-file-modal');
            }
        });
    });
    document.querySelectorAll('.file-type-option').forEach(btn => {
        btn.addEventListener('click', () => core.addFile(btn.dataset.type));
    });
};

// Make core globally accessible for inline event handlers like ondblclick
window.core = core;

// Initialize Application
const init = () => {
  console.log('Initializing Cyber-Deck 2025...');
  core.renderTabs();
  core.updateEditorContent();
  core.updateStatusBar();
  initEventListeners();
  effects.showNotification('System Online. Welcome to CODEFIX.', 'success');
};

document.addEventListener('DOMContentLoaded', init);