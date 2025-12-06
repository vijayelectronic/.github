class VoiceAgent {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.voices = [];

        // DOM Elements
        this.widget = document.getElementById('ai-widget');
        this.micBtn = document.getElementById('mic-btn');
        this.statusText = document.getElementById('agent-status');
        this.visualizer = document.getElementById('voice-visualizer');

        // Initialize
        this.initSpeechRecognition();
        this.loadVoices();
        this.setupEventListeners();

        // Responses based on User Request
        this.responses = {
            'price': "For CCTV Cameras, the 2MP model ranges from 1200 to 1800 rupees. A 4-Channel DVR is between 1800 and 2500 rupees. Installation is around 200 to 350 rupees per camera. LED TV repairs start from 300 rupees. Please note, final price technician check karne ke baad confirm hota hai.",
            'location': "Hamari shop Purani Bazar, Unnao me hai. You can search 'Vijay Electronics Unnao' on Google Maps. Pickup and home service dono available hai.",
            'address': "Hamari shop Purani Bazar, Unnao me hai. You can search 'Vijay Electronics Unnao' on Google Maps.",
            'booking': "Sir, main booking kara deta hoon. Aap WhatsApp par 8090090051 par apna naam, address, aur problem ka photo bhej dijiye.",
            'repair': "WhatsApp par 8090090051 par message bhej dijiye, hum booking kar lenge.",
            'cctv': "We have Dome, Bullet, PTZ, and Wireless cameras. 1MP to 4MP HD and IP cameras are available with mobile view support.",
            'default': "Namaste! I am the Vijay Electronics AI Assistant. I can help with CCTV, TV repair, and laptop services. Aap price, location, ya booking ke baare mein pooch sakte hain."
        };

        // Welcome message
        setTimeout(() => this.speak(this.responses.default), 1000);
    }

    initSpeechRecognition() {
        if ('webkitSpeechRecognition' in window) {
            this.recognition = new webkitSpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-IN'; // Indian English

            this.recognition.onstart = () => {
                this.isListening = true;
                this.updateUI('Listening...');
                this.micBtn.classList.add('listening');
                this.visualizer.classList.add('active');
            };

            this.recognition.onend = () => {
                this.isListening = false;
                this.micBtn.classList.remove('listening');
                this.visualizer.classList.remove('active');
                if (this.statusText.textContent === 'Listening...') {
                    this.updateUI('Tap to Speak');
                }
            };

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript.toLowerCase();
                console.log('User said:', transcript);
                this.processCommand(transcript);
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                this.updateUI('Error. Tap to retry.');
                this.isListening = false;
            };
        } else {
            this.updateUI('Voice not supported');
            this.micBtn.disabled = true;
        }
    }

    loadVoices() {
        // Try to select an Indian voice if available
        let attempts = 0;
        const load = () => {
            this.voices = this.synthesis.getVoices();
            if (this.voices.length === 0 && attempts < 10) {
                attempts++;
                setTimeout(load, 100);
            }
        };
        load();
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = () => {
                this.voices = this.synthesis.getVoices();
            };
        }
    }

    setupEventListeners() {
        this.micBtn.addEventListener('click', () => {
            if (this.isListening) {
                this.recognition.stop();
            } else {
                this.synthesis.cancel(); // Stop talking if currently talking
                this.recognition.start();
            }
        });
    }

    processCommand(text) {
        this.updateUI('Thinking...');

        let response = this.responses.default;

        // Simple keyword matching
        if (text.includes('price') || text.includes('cost') || text.includes('rate') || text.includes('kitne ka')) {
            response = this.responses.price;
        } else if (text.includes('location') || text.includes('address') || text.includes('where') || text.includes('kahan')) {
            response = this.responses.location;
        } else if (text.includes('book') || text.includes('appointment') || text.includes('visit') || text.includes('aana')) {
            response = this.responses.booking;
        } else if (text.includes('repair') || text.includes('fix') || text.includes('kharab')) {
            response = this.responses.repair;
        } else if (text.includes('camera') || text.includes('cctv') || text.includes('dvr')) {
            response = this.responses.cctv;
        }

        this.updateUI(text); // Show what was heard
        setTimeout(() => this.speak(response), 500);
    }

    speak(text) {
        if (this.synthesis.speaking) {
            this.synthesis.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);

        // Find an Indian English voice or Hindi voice
        const indianVoice = this.voices.find(voice =>
            voice.lang.includes('en-IN') || voice.lang.includes('hi-IN')
        );

        if (indianVoice) {
            utterance.voice = indianVoice;
        }

        utterance.rate = 1;
        utterance.pitch = 1;

        utterance.onstart = () => {
            this.visualizer.classList.add('speaking');
        };

        utterance.onend = () => {
            this.visualizer.classList.remove('speaking');
            this.updateUI('Tap to Speak');
        };

        this.synthesis.speak(utterance);
    }

    updateUI(status) {
        this.statusText.textContent = status;
    }
}

// Initialize on load
window.addEventListener('load', () => {
    const agent = new VoiceAgent();
});
