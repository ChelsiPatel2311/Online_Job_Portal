import React, { useState } from 'react';

/**
 * PhoneInput — Indian phone number input with  +91 prefix
 *
 * Props:
 *   name        - input name
 *   value       - current value
 *   onChange    - change handler (receives synthetic event)
 *   onBlur      - blur handler
 *   error       - error message string
 *   touched     - boolean
 *   placeholder - placeholder text (default: "10-digit mobile number")
 *   label       - label text (default: "Contact Number *")
 */
const PhoneInput = ({
  name = 'contactNumber',
  value = '',
  onChange,
  onBlur,
  error,
  touched,
  placeholder = '10-digit mobile number',
  label = 'Contact Number *',
}) => {
  const [focused, setFocused] = useState(false);

  const hasError = touched && error;

  const borderColor = hasError
    ? '#ff4444'
    : focused
    ? '#667eea'
    : '#e1e4e8';

  // Only allow digits, max 10
  const handleChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    // Simulate a synthetic event so useForm works correctly
    onChange({ target: { name, value: digits } });
  };

  const handleBlur = (e) => {
    setFocused(false);
    if (onBlur) onBlur({ target: { name, value } });
  };

  return (
    <div className="form-group">
      {label && (
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333', fontSize: '14px' }}>
          {label}
        </label>
      )}

      {/* Input wrapper */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        border: `2px solid ${borderColor}`,
        borderRadius: '8px',
        overflow: 'hidden',
        transition: 'border-color 0.25s ease',
        background: 'white',
      }}>
        {/*  +91 prefix */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '0 12px',
          background: focused ? '#f0f0ff' : '#f8f9ff',
          borderRight: `2px solid ${borderColor}`,
          height: '46px',
          whiteSpace: 'nowrap',
          flexShrink: 0,
          transition: 'background 0.25s ease',
          userSelect: 'none',
        }}>
          <span style={{ fontSize: '22px', lineHeight: 1 }}></span>
          <span style={{ fontWeight: '700', color: '#333', fontSize: '14px' }}>+91</span>
        </div>

        {/* Number input */}
        <input
          type="tel"
          name={name}
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          placeholder={placeholder}
          maxLength={10}
          inputMode="numeric"
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            padding: '12px 14px',
            fontSize: '14px',
            background: 'transparent',
            color: '#333',
            fontFamily: 'inherit',
          }}
        />

        {/* Character counter */}
        <span style={{
          padding: '0 10px',
          fontSize: '12px',
          color: value.length === 10 ? '#28a745' : '#999',
          fontWeight: value.length === 10 ? '700' : '400',
          flexShrink: 0,
        }}>
          {value.length}/10
        </span>
      </div>

      {/* Error message */}
      {hasError && (
        <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '5px' }}>
          {error}
        </div>
      )}

      {/* Success tick */}
      {touched && !error && value.length === 10 && (
        <div style={{ color: '#28a745', fontSize: '12px', marginTop: '5px' }}>
           Valid mobile number
        </div>
      )}
    </div>
  );
};

export default PhoneInput;
