import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import LoginCard from "../components/LoginCard"; // We will likely refactor these next, but keeping import for now
import SignupCard from "../components/SignUpCard"; // Same as above
import { Sword } from "lucide-react"; // Replaces FaChess icons with something abstract or keep generic

// We'll reimplement the internal logic of Login/Signup inline or wrap them properly
// For now, let's build the Layout structure first.

function HomeCard({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("http://localhost:8080/home", {
          method: "GET",
          credentials: "include",
        });
        if (response.ok) {
          setIsAuthenticated(true);
          onLoginSuccess();
          navigate("/home");
        }
      } catch (error) {
        console.error("Auth check failed", error);
      }
    };
    checkAuth();
  }, [navigate, onLoginSuccess]);

  if (isAuthenticated) return null; // Or a loading spinner

  return (
    <div className="auth-page-container">
      {/* Left Side - Visuals */}
      <div className="auth-visual-side">
        <div className="visual-content">
          <div className="brand-logo">
            <Sword size={40} className="text-accent" />
            <span className="brand-name">IndiChess</span>
          </div>
          <h1 className="visual-heading">
            Master the Game.<br />
            <span className="text-gradient">Redefine Strategy.</span>
          </h1>
          <p className="visual-desc">
            Experience the next generation of chess.
            Analyze with top engines, challenge AI personas,
            and compete globally in a futuristic interface.
          </p>

          <div className="visual-stats">
            <div className="stat-item">
              <h3>10M+</h3>
              <p>Games Played</p>
            </div>
            <div className="stat-item">
              <h3>50+</h3>
              <p>AI Personalities</p>
            </div>
          </div>
        </div>

        {/* Animated Background Elements */}
        <div className="mesh-gradient-1"></div>
        <div className="mesh-gradient-2"></div>
      </div>

      {/* Right Side - Form */}
      <div className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-header">
            <h2>{isLogin ? "Welcome Back" : "Create Account"}</h2>
            <p className="auth-subtext">
              {isLogin ? "Enter your credentials to access your account." : "Join the community today."}
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={isLogin ? "login" : "signup"}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {isLogin ? (
                // Passing props to existing components, but we will likely need to rewrite them strictly 
                // to match the new UI. For now, I'm wrapping them.
                // Actually, to ensure seamless UI, I should probably REWRITE LoginCard/SignupCard content directly here
                // or make them pure form components without their own containers.
                // Let's assume we will rewrite them in the next step to be "pure forms".
                <LoginCard
                  handleToggleSignup={() => setIsLogin(false)}
                  onLoginSuccess={onLoginSuccess}
                  isEmbedded={true} // specific prop to tell component to strip its old container
                />
              ) : (
                <SignupCard
                  handleToggleSignup={() => setIsLogin(true)}
                  isEmbedded={true}
                />
              )}
            </motion.div>
          </AnimatePresence>

          <div className="auth-footer">
            <p>
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button
                className="link-btn"
                onClick={() => setIsLogin(!isLogin)}
              >
                {isLogin ? "Sign Up" : "Log In"}
              </button>
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        .auth-page-container {
          display: flex;
          height: 100vh;
          width: 100vw;
          background: var(--bg-primary);
          overflow: hidden;
        }

        .auth-visual-side {
          flex: 1;
          position: relative;
          background: var(--bg-secondary);
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 4rem;
          overflow: hidden;
        }

        .visual-content {
          position: relative;
          z-index: 10;
          max-width: 600px;
        }

        .brand-logo {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 3rem;
        }
        .text-accent { color: var(--accent-primary); }
        .brand-name { font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; }

        .visual-heading {
          font-size: 3.5rem;
          line-height: 1.1;
          margin-bottom: 1.5rem;
        }

        .visual-desc {
          font-size: 1.125rem;
          color: var(--text-secondary);
          max-width: 480px;
          margin-bottom: 3rem;
        }

        .visual-stats {
          display: flex;
          gap: 3rem;
          padding-top: 2rem;
          border-top: 1px solid var(--border-subtle);
        }
        .stat-item h3 { font-size: 2rem; margin-bottom: 0.25rem; color: var(--text-primary); }
        .stat-item p { color: var(--text-tertiary); font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; }

        /* Abstract Mesh Gradients */
        .mesh-gradient-1 {
          position: absolute;
          top: -20%;
          right: -10%;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(0,240,255,0.15) 0%, rgba(0,0,0,0) 70%);
          filter: blur(60px);
          animation: float 10s infinite ease-in-out;
        }
        .mesh-gradient-2 {
          position: absolute;
          bottom: -10%;
          left: -10%;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(112,0,255,0.15) 0%, rgba(0,0,0,0) 70%);
          filter: blur(60px);
          animation: float 12s infinite ease-in-out reverse;
        }

        @keyframes float {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(20px, 40px); }
        }

        .auth-form-side {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-primary);
          padding: 2rem;
        }

        .auth-form-container {
          width: 100%;
          max-width: 420px;
        }

        .auth-header {
          margin-bottom: 2rem;
        }
        .auth-header h2 { font-size: 2rem; margin-bottom: 0.5rem; }
        .auth-subtext { color: var(--text-secondary); }

        .auth-footer {
          margin-top: 2rem;
          text-align: center;
          color: var(--text-secondary);
          font-size: 0.875rem;
        }
        
        .link-btn {
          color: var(--accent-primary);
          font-weight: 600;
          margin-left: 0.5rem;
        }
        .link-btn:hover { text-decoration: underline; }

        @media (max-width: 900px) {
          .auth-page-container { flex-direction: column; overflow-y: auto; }
          .auth-visual-side { padding: 3rem 2rem; min-height: 300px; flex: none; }
          .visual-heading { font-size: 2.5rem; }
          .mesh-gradient-1, .mesh-gradient-2 { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

export default HomeCard;
