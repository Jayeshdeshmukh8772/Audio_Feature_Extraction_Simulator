class AudioFingerprintSimulator {
    constructor() {
        this.audioFile = null;
        this.fingerprints = [];
        this.currentPage = 1;
        this.rowsPerPage = 100;
        this.filteredData = [];
        this.charts = {};
        this.processing = false;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupDragAndDrop();
    }

    bindEvents() {
        // File upload
        document.getElementById('audioFile').addEventListener('change', (e) => {
            this.handleFileSelect(e.target.files[0]);
        });

        // Process button
        document.getElementById('processBtn').addEventListener('click', () => {
            this.processAudio();
        });

        // Export button
        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        // Reset button
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetAnalysis();
        });

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.filterData(e.target.value);
        });

        // Rows per page
        document.getElementById('rowsPerPage').addEventListener('change', (e) => {
            this.rowsPerPage = parseInt(e.target.value);
            this.currentPage = 1;
            this.renderTable();
        });

        // Pagination
        document.getElementById('prevPage').addEventListener('click', () => {
            if (this.currentPage > 1) {
                this.currentPage--;
                this.renderTable();
            }
        });

        document.getElementById('nextPage').addEventListener('click', () => {
            const maxPage = Math.ceil(this.filteredData.length / this.rowsPerPage);
            if (this.currentPage < maxPage) {
                this.currentPage++;
                this.renderTable();
            }
        });
    }

    setupDragAndDrop() {
        const uploadArea = document.getElementById('uploadArea');

        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, this.preventDefaults, false);
            document.body.addEventListener(eventName, this.preventDefaults, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => uploadArea.classList.add('dragover'), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => uploadArea.classList.remove('dragover'), false);
        });

        uploadArea.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileSelect(files[0]);
            }
        });
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    handleFileSelect(file) {
        if (!file) return;

        // Validate file type
        const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/flac', 'audio/ogg'];
        if (!allowedTypes.some(type => file.type.includes(type.split('/')[1]))) {
            alert('Please select a valid audio file (WAV, MP3, FLAC, OGG)');
            return;
        }

        this.audioFile = file;
        this.showFileInfo(file);
        document.getElementById('processBtn').disabled = false;
    }

    showFileInfo(file) {
        const fileInfo = document.getElementById('fileInfo');
        const fileName = document.getElementById('fileName');
        const fileSize = document.getElementById('fileSize');

        fileName.textContent = file.name;
        fileSize.textContent = this.formatFileSize(file.size);
        fileInfo.style.display = 'block';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async processAudio() {
        if (this.processing) return;
        this.processing = true;

        // Hide upload section and show processing
        document.querySelector('.upload-section').style.display = 'none';
        document.getElementById('processingSection').style.display = 'block';

        // Simulate processing stages
        await this.simulateProcessing();

        // Generate mock fingerprint data
        this.generateMockFingerprints();

        // Show results
        document.getElementById('processingSection').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'block';

        // Render results
        this.renderResults();
        this.processing = false;
    }

    async simulateProcessing() {
        const stages = [
            { id: 'stage1', text: 'Loading audio data', duration: 1000 },
            { id: 'stage2', text: 'Computing spectral features', duration: 1500 },
            { id: 'stage3', text: 'Extracting MFCC coefficients', duration: 2000 },
            { id: 'stage4', text: 'Generating fingerprints', duration: 1200 }
        ];

        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        const progressStage = document.getElementById('progressStage');

        let totalProgress = 0;
        const totalDuration = stages.reduce((sum, stage) => sum + stage.duration, 0);

        for (let i = 0; i < stages.length; i++) {
            const stage = stages[i];
            const stageElement = document.getElementById(stage.id);
            
            // Mark current stage as active
            stageElement.classList.add('active');
            stageElement.querySelector('i').className = 'fas fa-circle-notch fa-spin';
            progressStage.textContent = stage.text;

            // Animate progress
            const startProgress = totalProgress;
            const endProgress = totalProgress + (stage.duration / totalDuration * 100);
            
            await this.animateProgress(progressFill, progressText, startProgress, endProgress, stage.duration);
            
            // Mark stage as complete
            stageElement.classList.remove('active');
            stageElement.classList.add('complete');
            stageElement.querySelector('i').className = 'fas fa-check-circle';
            
            totalProgress = endProgress;
        }

        progressStage.textContent = 'Processing complete!';
    }

    animateProgress(progressFill, progressText, start, end, duration) {
        return new Promise(resolve => {
            const startTime = Date.now();
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const currentProgress = start + (end - start) * progress;
                
                progressFill.style.width = `${currentProgress}%`;
                progressText.textContent = `${Math.round(currentProgress)}%`;
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    resolve();
                }
            };
            animate();
        });
    }

    generateMockFingerprints() {
        const frameLength = parseInt(document.getElementById('frameLength').value);
        const hopLength = parseInt(document.getElementById('hopLength').value);
        const category = document.getElementById('category').value;
        
        // Simulate audio duration (random between 10-60 seconds)
        const duration = Math.random() * 50 + 10;
        const sampleRate = 44100;
        const totalFrames = Math.floor((duration * sampleRate - frameLength) / hopLength) + 1;
        
        this.fingerprints = [];
        
        // Generate realistic fingerprint data
        for (let i = 0; i < totalFrames; i++) {
            const time = i * hopLength / sampleRate;
            
            // Generate realistic features with some coherent patterns
            const rms = this.generateRMS(time, duration, category);
            const zcr = this.generateZCR(time, category);
            const flatness = Math.random() * 0.8 + 0.1;
            const centroid = this.generateSpectralCentroid(time, category);
            const onsetStrength = this.generateOnsetStrength(time, category);
            const mfccs = this.generateMFCCs(time, category);
            
            // Only include frames with sufficient energy
            if (rms > 1e-4) {
                this.fingerprints.push({
                    frameIndex: i,
                    time: parseFloat(time.toFixed(3)),
                    rms: parseFloat(rms.toFixed(6)),
                    zcr: parseFloat(zcr.toFixed(6)),
                    flatness: parseFloat(flatness.toFixed(6)),
                    centroid: parseFloat(centroid.toFixed(2)),
                    onsetStrength: parseFloat(onsetStrength.toFixed(6)),
                    mfccs: mfccs.map(m => parseFloat(m.toFixed(4)))
                });
            }
        }
        
        this.filteredData = [...this.fingerprints];
    }

    generateRMS(time, duration, category) {
        let baseRMS = 0.01;
        
        // Category-specific patterns
        if (category === 'music') {
            baseRMS = 0.1 + 0.05 * Math.sin(time * 0.5) + 0.03 * Math.sin(time * 2);
        } else if (category === 'speech') {
            baseRMS = 0.05 + 0.04 * Math.random() * (Math.sin(time * 3) > 0 ? 1 : 0.1);
        } else if (category === 'alert') {
            baseRMS = 0.2 + 0.1 * Math.sin(time * 10);
        }
        
        // Add some noise and envelope
        const envelope = Math.exp(-Math.pow((time - duration/2) / (duration/4), 2));
        return baseRMS * envelope + Math.random() * 0.01;
    }

    generateZCR(time, category) {
        let baseZCR = 0.1;
        
        if (category === 'speech') {
            baseZCR = 0.15 + 0.1 * Math.random();
        } else if (category === 'music') {
            baseZCR = 0.05 + 0.05 * Math.random();
        }
        
        return baseZCR + Math.random() * 0.05;
    }

    generateSpectralCentroid(time, category) {
        let baseCentroid = 2000;
        
        if (category === 'speech') {
            baseCentroid = 1500 + 500 * Math.sin(time * 2);
        } else if (category === 'music') {
            baseCentroid = 2500 + 1000 * Math.sin(time * 0.3);
        } else if (category === 'alert') {
            baseCentroid = 4000 + 2000 * Math.sin(time * 8);
        }
        
        return baseCentroid + (Math.random() - 0.5) * 500;
    }

    generateOnsetStrength(time, category) {
        let strength = Math.random() * 0.1;
        
        if (category === 'music') {
            // Simulate beat pattern
            const beatTime = time % 0.5;
            if (beatTime < 0.05) {
                strength += 0.3;
            }
        }
        
        return strength;
    }

    generateMFCCs(time, category) {
        const mfccs = [];
        
        for (let i = 0; i < 13; i++) {
            let value = (Math.random() - 0.5) * 20;
            
            // First MFCC typically has higher values
            if (i === 0) {
                value += 10;
            }
            
            // Add category-specific patterns
            if (category === 'speech' && i < 5) {
                value += Math.sin(time + i) * 5;
            }
            
            mfccs.push(value);
        }
        
        return mfccs;
    }

    renderResults() {
        this.updateStats();
        this.renderCharts();
        this.renderTable();
    }

    updateStats() {
        const totalFrames = this.fingerprints.length;
        const duration = totalFrames > 0 ? Math.max(...this.fingerprints.map(f => f.time)) : 0;
        const avgRMS = totalFrames > 0 ? this.fingerprints.reduce((sum, f) => sum + f.rms, 0) / totalFrames : 0;
        
        document.getElementById('totalFrames').textContent = totalFrames.toLocaleString();
        document.getElementById('duration').textContent = `${duration.toFixed(1)}s`;
        document.getElementById('avgRMS').textContent = avgRMS.toFixed(6);
    }

    renderCharts() {
        const labels = this.fingerprints.map(f => f.time.toFixed(2));
        
        // RMS Chart
        this.renderLineChart('rmsChart', 'RMS Energy', labels, 
            this.fingerprints.map(f => f.rms), '#2563EB');
        
        // Spectral Centroid Chart
        this.renderLineChart('centroidChart', 'Spectral Centroid (Hz)', labels, 
            this.fingerprints.map(f => f.centroid), '#0D9488');
        
        // Zero Crossing Rate Chart
        this.renderLineChart('zcrChart', 'Zero Crossing Rate', labels, 
            this.fingerprints.map(f => f.zcr), '#EA580C');
        
        // MFCC Heatmap
        this.renderMFCCHeatmap('mfccChart');
    }

    renderLineChart(canvasId, label, labels, data, color) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        // Destroy existing chart if it exists
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }
        
        this.charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: label,
                    data: data,
                    borderColor: color,
                    backgroundColor: color + '20',
                    fill: true,
                    tension: 0.1,
                    pointRadius: 0,
                    pointHoverRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Time (seconds)'
                        },
                        ticks: {
                            maxTicksLimit: 10
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: label
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }

    renderMFCCHeatmap(canvasId) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        // Destroy existing chart if it exists
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }
        
        // Sample data points for heatmap (first 5 MFCCs, every 10th frame)
        const sampledData = this.fingerprints.filter((_, i) => i % 10 === 0);
        const heatmapData = [];
        
        for (let mfccIdx = 0; mfccIdx < 5; mfccIdx++) {
            for (let frameIdx = 0; frameIdx < sampledData.length; frameIdx++) {
                heatmapData.push({
                    x: frameIdx,
                    y: mfccIdx,
                    v: sampledData[frameIdx].mfccs[mfccIdx]
                });
            }
        }
        
        this.charts[canvasId] = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'MFCC Values',
                    data: heatmapData,
                    backgroundColor: (ctx) => {
                        const value = ctx.parsed.v;
                        const intensity = Math.abs(value) / 20; // Normalize to 0-1
                        const alpha = Math.min(intensity, 1);
                        return value > 0 ? `rgba(37, 99, 235, ${alpha})` : `rgba(234, 88, 12, ${alpha})`;
                    },
                    pointRadius: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Frame Index (sampled)'
                        },
                        type: 'linear'
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'MFCC Coefficient'
                        },
                        type: 'linear',
                        min: 0,
                        max: 4,
                        ticks: {
                            stepSize: 1,
                            callback: (value) => `MFCC ${value + 1}`
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            title: () => '',
                            label: (context) => {
                                const frame = Math.round(context.parsed.x);
                                const mfcc = Math.round(context.parsed.y) + 1;
                                const value = context.parsed.v.toFixed(4);
                                return `Frame ${frame}, MFCC ${mfcc}: ${value}`;
                            }
                        }
                    }
                }
            }
        });
    }

    renderTable() {
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = '';
        
        const startIdx = (this.currentPage - 1) * this.rowsPerPage;
        const endIdx = Math.min(startIdx + this.rowsPerPage, this.filteredData.length);
        
        for (let i = startIdx; i < endIdx; i++) {
            const fp = this.filteredData[i];
            const row = document.createElement('tr');
            
            row.innerHTML = `
                <td>${fp.frameIndex}</td>
                <td>${fp.time}</td>
                <td>${fp.rms}</td>
                <td>${fp.zcr}</td>
                <td>${fp.flatness}</td>
                <td>${fp.centroid}</td>
                <td>${fp.onsetStrength}</td>
                <td>${fp.mfccs[0]}</td>
                <td>${fp.mfccs[1]}</td>
                <td>${fp.mfccs[2]}</td>
                <td>${fp.mfccs[3]}</td>
                <td>${fp.mfccs[4]}</td>
            `;
            
            tbody.appendChild(row);
        }
        
        this.updatePagination();
    }

    updatePagination() {
        const maxPage = Math.ceil(this.filteredData.length / this.rowsPerPage);
        
        document.getElementById('prevPage').disabled = this.currentPage <= 1;
        document.getElementById('nextPage').disabled = this.currentPage >= maxPage;
        document.getElementById('pageInfo').textContent = `Page ${this.currentPage} of ${maxPage}`;
    }

    filterData(searchTerm) {
        if (!searchTerm) {
            this.filteredData = [...this.fingerprints];
        } else {
            const term = searchTerm.toLowerCase();
            this.filteredData = this.fingerprints.filter(fp => 
                fp.frameIndex.toString().includes(term) ||
                fp.time.toString().includes(term)
            );
        }
        
        this.currentPage = 1;
        this.renderTable();
    }

    exportData() {
        if (this.fingerprints.length === 0) {
            alert('No data to export');
            return;
        }
        
        // Create CSV content
        const headers = [
            'Frame', 'Time (s)', 'RMS', 'ZCR', 'Flatness', 'Centroid', 'Onset',
            'MFCC1', 'MFCC2', 'MFCC3', 'MFCC4', 'MFCC5', 'MFCC6', 'MFCC7',
            'MFCC8', 'MFCC9', 'MFCC10', 'MFCC11', 'MFCC12', 'MFCC13'
        ];
        
        const csvContent = [
            headers.join(','),
            ...this.fingerprints.map(fp => [
                fp.frameIndex,
                fp.time,
                fp.rms,
                fp.zcr,
                fp.flatness,
                fp.centroid,
                fp.onsetStrength,
                ...fp.mfccs
            ].join(','))
        ].join('\n');
        
        // Create and trigger download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${this.audioFile.name}_fingerprints.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    resetAnalysis() {
        // Reset all data
        this.audioFile = null;
        this.fingerprints = [];
        this.filteredData = [];
        this.currentPage = 1;
        
        // Destroy charts
        Object.values(this.charts).forEach(chart => chart.destroy());
        this.charts = {};
        
        // Reset UI
        document.querySelector('.upload-section').style.display = 'block';
        document.getElementById('processingSection').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('fileInfo').style.display = 'none';
        document.getElementById('processBtn').disabled = true;
        document.getElementById('audioFile').value = '';
        document.getElementById('searchInput').value = '';
        
        // Reset processing stages
        ['stage1', 'stage2', 'stage3', 'stage4'].forEach(id => {
            const stage = document.getElementById(id);
            stage.classList.remove('active', 'complete');
            stage.querySelector('i').className = 'fas fa-circle';
        });
        
        // Reset progress
        document.getElementById('progressFill').style.width = '0%';
        document.getElementById('progressText').textContent = '0%';
        document.getElementById('progressStage').textContent = 'Initializing...';
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new AudioFingerprintSimulator();
});