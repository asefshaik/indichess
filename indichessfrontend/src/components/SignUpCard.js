import React, { useState } from "react";
import axios from "axios";
import Input from "./ui/Input";
import Button from "./ui/Button";
import { User, Mail, Lock, Globe } from "lucide-react";

function SignupCard({ handleToggleSignup }) {
  const [formData, setFormData] = useState({
    username: "",
    emailId: "",
    password: "",
    country: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8080/auth/signup",
        formData,
        { withCredentials: true }
      );

      if (response.status === 200 || response.status === 201) {
        handleToggleSignup();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSignup} className="flex-col gap-4">
        {error && (
          <div style={{
            padding: '10px',
            background: 'rgba(255, 77, 77, 0.1)',
            border: '1px solid #ff4d4d',
            borderRadius: '8px',
            color: '#ff4d4d',
            fontSize: '0.875rem'
          }}>
            {error}
          </div>
        )}

        <Input
          label="Username"
          icon={User}
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="Choose a username"
          required
        />

        <Input
          label="Email Address"
          icon={Mail}
          type="email"
          name="emailId"
          value={formData.emailId}
          onChange={handleChange}
          placeholder="name@example.com"
          required
        />

        <Input
          label="Password"
          icon={Lock}
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Create a password"
          required
        />

        {/* Custom Select for Country using generic HTML select styled to look decent for now, 
             or we could make a Select component. Let's stick to standard select with custom class. */}
        <div className="ui-input-wrapper">
          <label className="ui-label">Country</label>
          <div className="ui-input-container">
            <Globe size={20} className="ui-input-icon" />
            <select
              name="country"
              required
              value={formData.country}
              onChange={handleChange}
              className="ui-input"
              style={{ appearance: 'none' }}
            >
              <option value="" disabled>Select Country</option>
              <option value="India">India</option>
              <option value="USA">USA</option>
              <option value="UK">UK</option>
              <option value="Canada">Canada</option>
            </select>
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default SignupCard;
