import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import SideNav from "../components/SideNav"; // This is now our new Sidebar
import Header from "../components/Header"; // We should likely simplify this too
import BotSetupModal from "../components/BotSetupModal";
import FriendSetupModal from "../components/FriendSetupModal";
import ProfileModal from "../components/ProfileModal";
import {
  Gamepad2, Zap, Clock, Trophy, Target, TrendingUp, Users, Sword
} from "lucide-react";
import Card from "../components/ui/Card";

function HomePage({ user, theme, toggleTheme, onUpdateSuccess }) {
  const [showProfile, setShowProfile] = useState(false);
  const [showBotSetup, setShowBotSetup] = useState(false);
  const [showFriendSetup, setShowFriendSetup] = useState(false);
  const navigate = useNavigate();

  const handleOpenProfile = () => setShowProfile(true);

  const quickActions = [
    { title: "Rapid 10+0", icon: Clock, color: "#00f0ff", type: "rapid", detail: "10 min clock" },
    { title: "Blitz 5+0", icon: Zap, color: "#7000ff", type: "blitz", detail: "5 min clock" },
    { title: "Bullet 1+0", icon: Target, color: "#ff0055", type: "bullet", detail: "1 min clock" }
  ];

  return (
    <div className="flex-row" style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <SideNav theme={theme} toggleTheme={toggleTheme} onOpenProfile={handleOpenProfile} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        {/* Simple Header Area */}
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="title-md">Welcome, <span className="text-gradient">{user?.username || "Player"}</span></h1>
            <p className="text-sm">Ready to make your move?</p>
          </div>
          <div className="flex-center" style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--bg-tertiary)', border: '1px solid var(--border-hover)' }}>
            <Users size={20} color="var(--text-secondary)" />
          </div>
        </div>

        <div className="dashboard-grid" style={{ padding: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

          {/* Main Action Area */}
          <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 className="title-md">Quick Play</h3>
            <div className="flex-row gap-4" style={{ flexWrap: 'wrap' }}>
              {quickActions.map((action, i) => (
                <Card
                  key={i}
                  className="play-card"
                  style={{ flex: 1, minWidth: '200px', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
                  onClick={() => {
                    console.log("Play " + action.type);
                    // Navigate to game logic
                    navigate("/game");
                  }}
                  whileHover={{ y: -5, boxShadow: `0 10px 30px -10px ${action.color}50`, borderColor: action.color }}
                >
                  <action.icon size={32} color={action.color} style={{ marginBottom: '1rem' }} />
                  <h4 style={{ fontSize: '1.25rem' }}>{action.title}</h4>
                  <p className="text-sm">{action.detail}</p>
                  <div style={{
                    position: 'absolute', right: -20, bottom: -20,
                    width: 100, height: 100, background: action.color,
                    filter: 'blur(60px)', opacity: 0.2
                  }} />
                </Card>
              ))}
            </div>

            <div className="flex-row gap-4" style={{ marginTop: '1rem' }}>
              <Card style={{ flex: 1, cursor: 'pointer' }} onClick={() => setShowBotSetup(true)} whileHover={{ scale: 1.01 }}>
                <div className="flex-row gap-4 flex-center" style={{ justifyContent: 'flex-start' }}>
                  <div style={{ padding: 12, borderRadius: 12, background: 'rgba(255, 255, 255, 0.05)' }}>
                    <Sword size={24} color="#fff" />
                  </div>
                  <div>
                    <h4>Play vs Bot</h4>
                    <p className="text-sm">Challenge Stockfish engines</p>
                  </div>
                </div>
              </Card>
              <Card style={{ flex: 1, cursor: 'pointer' }} onClick={() => setShowFriendSetup(true)} whileHover={{ scale: 1.01 }}>
                <div className="flex-row gap-4 flex-center" style={{ justifyContent: 'flex-start' }}>
                  <div style={{ padding: 12, borderRadius: 12, background: 'rgba(255, 255, 255, 0.05)' }}>
                    <Users size={24} color="#fff" />
                  </div>
                  <div>
                    <h4>Play a Friend</h4>
                    <p className="text-sm">Invite for a match</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Sidebar Stats Area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 className="title-md">Performance</h3>
            <Card>
              <div className="flex-row gap-4" style={{ marginBottom: '1.5rem', alignItems: 'center' }}>
                <Trophy size={24} color="#ffcc00" />
                <div>
                  <div className="text-sm">Current Rating</div>
                  <div className="title-lg">{user?.elo || 1200}</div>
                </div>
              </div>
              <div className="flex-col gap-4">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-secondary">Win Rate</span>
                  <span className="text-primary">{user?.winRate || "50%"}</span>
                </div>
                <div style={{ width: '100%', height: 6, background: 'var(--bg-tertiary)', borderRadius: 10, overflow: 'hidden' }}>
                  <div style={{ width: user?.winRate || '50%', height: '100%', background: 'var(--accent-gradient)' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                  <span className="text-secondary">Games Played</span>
                  <span className="text-primary">{user?.gamesPlayed || 0}</span>
                </div>
              </div>
            </Card>

            <Card>
              <h4 style={{ marginBottom: '1rem' }}>Recent Activity</h4>
              <div className="text-sm text-secondary">No recent games found.</div>
              {/* Placeholder for list */}
            </Card>
          </div>

        </div>
      </div>

      {showBotSetup && <BotSetupModal onClose={() => setShowBotSetup(false)} onSelect={() => { setShowBotSetup(false); navigate("/game"); }} />}
      {showFriendSetup && <FriendSetupModal onClose={() => setShowFriendSetup(false)} onSelect={() => { setShowFriendSetup(false); navigate("/game"); }} />}
      {showProfile && user && <ProfileModal user={user} onClose={() => setShowProfile(false)} onUpdateSuccess={onUpdateSuccess} />}
    </div>
  );
}

export default HomePage;
