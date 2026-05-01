import { useTheme } from '@/contexts/ThemeContext';
import { FiSun, FiMoon } from "react-icons/fi";


import { Switch } from './switch';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex items-center gap-2" title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
      <FiSun size={25} />
      <Switch
        checked={theme === 'dark'}
        onCheckedChange={toggleTheme}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      />
      <FiMoon size={25}/>
    </div>
  );
}
