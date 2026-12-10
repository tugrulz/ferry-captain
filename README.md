# Ferry Captain (Vapur Kaptanı)

A tiny top-down pixel-art Bosphorus ferry game. Steer with throttle and rudder from the European pier to the Asian pier, ride the surface current (strongest mid-channel), dodge tankers, cargo ships, skiffs and their wakes, and dock gently to load passengers.

- Six real route pairs: Eminönü–Üsküdar, Karaköy–Kadıköy, Beşiktaş–Üsküdar, Kabataş–Kadıköy, Sarıyer–Anadolu Kavağı, Rumeli Kavağı–Anadolu Kavağı, with growing traffic, fog, night and a storm.
- Score: on-time arrival, passenger comfort (hard turns, wakes, collisions) and fuel.
- Harbour master radio in English and Turkish; EN/TR toggle; WebAudio horn and engine hum with mute; progress saved in localStorage.
- Controls: arrows/WASD (up/down throttle, left/right rudder), Space horn, M mute, on-screen touch buttons. `prefers-reduced-motion` disables screen shake.

## Run

    python -m http.server 8791   # then open http://localhost:8791/

## Test

    node --test test/physics.test.js

Covers the current drift and the docking speed threshold (`physics.js`).

## Licence

Code: MIT, Copyright (c) 2026 Ferry Captain contributors. Art is drawn procedurally in code; no third-party assets.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

Made with Claude.
