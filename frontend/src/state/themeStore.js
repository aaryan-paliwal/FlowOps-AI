import { create } from 'zustand';

// FlowOps HQ has a single, unified signature UI: Aurora Glass (Crimson Obsidian)
export const THEMES = [
    {
        id: 'aurora-glass',
        name: 'Aurora Glass (Crimson Obsidian)',
        tagline: 'Obsidian Black, Dual Crimson & Laser Lime',
        description: 'Raycast & macOS Pro frosted glassmorphism. Deep obsidian black glass canvas with dual-shade wine/crimson glow and complementary laser lime telemetry.',
        badge: 'Default',
        primaryColor: '#ef4444',
        secondaryColor: '#991b1b',
        complementaryColor: '#CBFF2E',
        bgBody: '#060507',
        bgCard: 'rgba(16, 10, 14, 0.72)',
        borderColor: 'rgba(153, 27, 27, 0.32)',
        activeBorder: '#ef4444',
        accentGlow: 'rgba(239, 68, 68, 0.35)',
        fontLabel: 'Modern Glass',
        previewTags: ['Pitch Black', 'Dual Crimson', 'Laser Lime'],
    },
];

export const useThemeStore = create((set, get) => {
    if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', 'aurora-glass');
    }

    return {
        activeThemeId: 'aurora-glass',
        isSwitcherOpen: false,
        openSwitcher: () => {},
        closeSwitcher: () => {},
        toggleSwitcher: () => {},
        setTheme: () => {},
        getActiveTheme: () => THEMES[0],
    };
});
