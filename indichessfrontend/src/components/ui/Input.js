import React from 'react';
import './Input.css';

const Input = ({
    label,
    icon: Icon,
    error,
    ...props
}) => {
    return (
        <div className="ui-input-wrapper">
            {label && <label className="ui-label">{label}</label>}
            <div className={`ui-input-container ${error ? 'error' : ''}`}>
                {Icon && <Icon size={20} className="ui-input-icon" />}
                <input className="ui-input" {...props} />
            </div>
            {error && <span className="ui-error-msg">{error}</span>}
        </div>
    );
};

export default Input;
