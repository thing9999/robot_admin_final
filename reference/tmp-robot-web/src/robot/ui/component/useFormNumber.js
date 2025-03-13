/* Deprecated - Not being used anymore */
import { useState } from 'react';

export function useFormNumber(ref, initialValue, title, storagePrefix = 'brohms') {
    const [value, setValue] = useState(initialValue);

    function handleChange(e) {
        try {
            setValue(e.target.value);
            const m = parseFloat(e.target.value);
            if (m <= 0) {
                throw new Error(`${title} must bigger than 0`, e.target.value, m);
            }
            ref.current = m;
            localStorage.setItem(`${storagePrefix}${title}`, m);
        } catch (err) {
            console.error(`${title} failed - ${err.message}`);
        }
    }

    const inputProps = {
        value: value,
        onChange: handleChange,
        id: title,
        label: title,
        size: "small"
    };

    return inputProps;
}
