import React from 'react';
import { ArrowRight, Zap, Shield, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Zap size={28} />,
      title: 'Lightning Fast',
      description: 'Built on Vite and React for unparalleled performance and an instant development experience.'
    },
    {
      icon: <Sparkles size={28} />,
      title: 'Premium Aesthetics',
      description: 'Glassmorphism, fluid animations, and a meticulously crafted dark theme out of the box.'
    },
    {
      icon: <Shield size={28} />,
      title: 'Production Ready',
      description: 'Fully typed with TypeScript, scalable architecture, and robust component design.'
    }
  ];

  return (
    <div className="container">
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge animate-fade-in">
            Next Generation Web App
          </div>
          
          <h1 className="hero-title animate-fade-in delay-100">
            Build Something <br />
            <span className="text-gradient-accent">Extraordinary</span>
          </h1>
          
          <p className="hero-subtitle animate-fade-in delay-200">
            A state-of-the-art React frontend architecture. Designed for speed, engineered for scalability, and crafted for maximum visual impact.
          </p>
          
          <div className="hero-actions animate-fade-in delay-300">
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/dashboard')}
            >
              Get Started <ArrowRight size={18} />
            </button>
            <button className="btn btn-secondary">
              View Documentation
            </button>
          </div>
        </div>
      </section>

      <section className="feature-grid animate-fade-in delay-300">
        {features.map((feature, index) => (
          <div key={index} className="feature-card glass-panel">
            <div className="feature-icon-wrapper">
              {feature.icon}
            </div>
            <h3 className="feature-title">{feature.title}</h3>
            <p className="feature-desc">{feature.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
};

export default Home;
