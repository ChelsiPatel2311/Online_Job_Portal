import { useState, useCallback } from 'react';

export const useForm = (initialValues, validationSchema, onSubmit) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = useCallback((fieldName, fieldValue) => {
    if (!validationSchema || !validationSchema[fieldName]) {
      return '';
    }

    const validators = Array.isArray(validationSchema[fieldName])
      ? validationSchema[fieldName]
      : [validationSchema[fieldName]];

    for (const validator of validators) {
      const result = validator(fieldValue);
      if (!result.isValid) {
        return result.message;
      }
    }

    return '';
  }, [validationSchema]);

  const handleChange = useCallback(
    (e) => {
      const { name, value, type, checked } = e.target;
      const newValue = type === 'checkbox' ? checked : value;

      setValues((prev) => ({
        ...prev,
        [name]: newValue,
      }));

      if (touched[name]) {
        const error = validate(name, newValue);
        setErrors((prev) => ({
          ...prev,
          [name]: error,
        }));
      }
    },
    [validate, touched]
  );

  const handleBlur = useCallback(
    (e) => {
      const { name, value } = e.target;
      setTouched((prev) => ({
        ...prev,
        [name]: true,
      }));

      const error = validate(name, value);
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    },
    [validate]
  );

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setIsSubmitting(true);

      const newErrors = {};
      Object.keys(validationSchema || {}).forEach((fieldName) => {
        const error = validate(fieldName, values[fieldName]);
        if (error) {
          newErrors[fieldName] = error;
        }
      });

      setErrors(newErrors);
      // Mark every validated field as touched so submit-time validation errors
      // are actually rendered (not only after the user blurs each field).
      setTouched((prev) => {
        const next = { ...prev };
        Object.keys(validationSchema || {}).forEach((fieldName) => {
          next[fieldName] = true;
        });
        return next;
      });

      if (Object.keys(newErrors).length === 0) {
        try {
          await onSubmit(values);
        } catch (error) {
          console.error('Form submission error:', error);
        }
      }

      setIsSubmitting(false);
    },
    [values, validationSchema, validate, onSubmit]
  );

  const resetForm = () => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  };

  const isFormValid = Object.keys(errors).length === 0 && Object.keys(touched).length > 0;

  return {
    values,
    setValues,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
    isFormValid,
    isSubmitting,
  };
};
