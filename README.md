# Style-Sync Frontend (Interface)

Expo + TypeScript mobile interface for the Style-Sync ecosystem.

## Stack

- React Native + Expo
- Styled Components for design system styling
- Moti for smooth transitions
- react-native-chart-kit for analytics charts

## 2026 UI Direction

- Dark-mode first visual language
- Bento-grid closet presentation
- Glassmorphism cards (frosted transparency + subtle borders)
- Animated weather and analytics blocks
- Accessibility-first `Color Blind Mode` toggle for readable color names

## Run

```bash
npm install
npx expo start
```

## Backend Connection

Set your backend URL for weather synchronization:

```bash
export EXPO_PUBLIC_API_URL="http://localhost:8000"
```

`App.tsx` fetches weather guidance from `/api/weather/recommendation` and updates the daily suggestion header.

## Key Files

- `App.tsx`: Navigation structure and two core screens (`Closet`, `Analytics`)
- `components/ClosetItem.tsx`: Digital closet tile with accessibility-aware color rendering
- `components/WeatherHeader.tsx`: Weather-sync suggestion card powered by backend data
