import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function handleScan(
  setScannedData: (data: string) => void,
) {
  let code = "";
  return (event: KeyboardEvent) => {

    if (event.key === "Enter") {
      event.preventDefault();

      const cleanedCode = code.trim().replace(/'000026/, ""); // For some reason, the scanner returns this at the start of the code.
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const hashRegex = /^[0-9a-f]{64}$/i;

      if (uuidRegex.test(cleanedCode) || hashRegex.test(cleanedCode)) {
        setScannedData(cleanedCode);
      } else {
        console.error("Invalid scan format:", cleanedCode);
      }

      code = "";
    } else if (event.code == 'Minus') {
      code += '-';
    } else {
      code += event.key;
    }

  };
}

export function parseDate(date: Date) {
  try {
    const dateObject = new Date(date);

    // Check if dateObject is valid
    if (isNaN(dateObject.getTime())) {
      throw new Error("Invalid date");
    }

    const today = new Date();

    if (dateObject.toDateString() === today.toDateString()) {
      return `Idag ${dateObject.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}`;
    }

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (dateObject.toDateString() === yesterday.toDateString()) {
      return `Igår ${dateObject.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}`;
    }

    return dateObject.toLocaleString('sv-SE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (error) {
    console.error("Error parsing date:", error); // Log the error for debugging
    return date.toString(); // Return the original date if there's an error
  }
}

export const authRoleToString: Record<string, string> = {
  CCC: 'CCC',
  GARDVAR: 'Gårdvar',
  ADMIN: 'Admin',
  KLADCHEF: 'Klädchef',
}