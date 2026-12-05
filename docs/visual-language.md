# 비주얼 원칙 · Visual Language

> 결락 사이트와 MV의 모든 장면에 적용하는 미술 방향이야. 장면을 새로 만들 때마다 이 원칙으로 먼저 검수해.

[English ↓](#english)

---

## 1. 미술 방향

- **이상한 나라는 출발점일 뿐**이야. 동화를 그대로 재현하거나 RPG처럼 만들지 않아. 서양 명화의 구도, 실사 시네마틱, 초현실주의, 드림코어, 리미널 스페이스, 레트로 퓨처리즘, 현대 설치미술을 섞어.
- **실제 촬영 같은 물성·빛·원근** 위에 **회화적 구도와 공기원근법**, 그리고 현실에 없는 공간 법칙을 얹어.
- 하지 않는 것: 게임 맵 같은 화면, 값싼 3D 렌더, 플라스틱 같은 인물, 과한 광택과 노이즈, 화면 안에 구워 넣은 글자·간판·로고. (글자는 항상 화면 위 별도 레이어로 얹어.)
- **파스텔만 고집하지 않아.** 코발트, 노랑, 초록, 핑크, 민트, 라벤더, 코랄, 흑백을 장면마다 의도적으로 대비시켜. 자개·홀로그램 빛은 유리·금속·일부 타일에만 골라서 써.
- **한 화면에 대표적인 불가능한 현상 하나**와 보조 요소 몇 개. 풍경 하나하나가 독립된 작품이자 무대 LED, MV 배경으로도 쓸 수 있게.
- **서로 안 어울리는 것이 한 공간에 자연스럽게**: 고전 × 현대, 건축 × 색, 현실 공간 × 비현실, 바뀐 중력. 공간마다 색과 상상력이 달라야 해.

## 2. 캐릭터 고정

- 네 사람은 모두 장신에 작은 머리, 긴 다리. 얼굴·헤어·피부·비율·의상을 컷마다 고정하고, 미화나 체형 왜곡은 하지 않아.
- 전신 컷은 발끝까지. 단체 컷은 서로의 키 차이(195 / 190 / 189 / 188 cm), 어깨, 손, 악기, 공간을 검수해.
- 메이크업은 피부 톤에 맞춘 은은한 정도.
- 사이트를 함께 돌아다니는 게임 캐릭터는 **치비 한 스타일로 통일**하고, 실사 멤버 컷과 섞지 않아.

## 3. 팔레트

### 멤버 꽃 고유색 (바꾸지 않음)

| 멤버 · 꽃 | Hex |
|---|---|
| 하진우 · 수국 | `#7C8FD6` |
| 채유성 · 동백 | `#BE1E4A` |
| 문태준 · 백합 아이보리 / 와인 | `#F2EFE6` / `#7A1A2C` |
| 채류현 · 능소화 | `#E8743B` |
| 검정 보이드 | `#0B0D12` |

### 수면 세계
`#EFA8C2` · `#9FD6C8` · `#82BDE0` · `#B9A5DD` · `#F6D98C` + 진주빛. 열차 구간은 분홍 → 라벤더 → 보라 → `#2F2350`.

### 낮 하늘 (비 갠 뒤 유리에 김이 서린 흐린 낮)
```css
background: linear-gradient(180deg,
  #B0C2D3 0%, #BAC9D9 11%, #C5D2DF 24%,
  #DDE2E7 50%, #ECECEA 70%, #E5E5E4 91%, #E0E1E0 100%);
```
노을, 해 원반, 골든아워 없이. 그림자는 차가운 쪽(`#A4B1C0`)으로.

## 4. 장면을 만드는 순서

1. 사람 없는 **배경 플레이트**를 먼저 만들고, 장면 사이 **연결 컷**을 시트로 모아 흐름을 검토해.
2. 흐름이 정해지면 인물을 얹고, 마지막에 장면 사이 **전환 모션**을 만들어.
3. 버전은 `_v1`, `_v2`로 쌓고 좋은 원본은 덮어쓰지 않아.
4. 매 단계마다 밝기·색 대비를 숫자로 재서 낮 하늘 기준에서 벗어난 컷을 다시 만들어.

---

## English

- Wonderland is a **starting point, not a literal fairy tale or an RPG**. We mix old-master composition, photoreal cinema, surrealism, dreamcore, liminal spaces, retro-futurism and contemporary installation art.
- **Photoreal materials, light and perspective** under a **painterly composition**, plus one spatial law that cannot exist. No game-map look, cheap 3D, plastic faces, heavy gloss or text baked into the image; type always sits on a separate layer.
- **Not pastel-only.** Each scene picks a deliberate contrast (cobalt, yellow, green, pink, mint, lavender, coral, black and white). Nacre and holographic light only on glass, metal and selected tiles.
- **One signature impossible phenomenon per frame.** Every background should stand on its own as an artwork, a stage LED loop or an MV plate.
- **Mismatched things living naturally together**: classical × modern, architecture × colour, real space × unreal, altered gravity.
- **Character lock:** tall builds, small heads, long legs; faces, hair, skin, proportions and outfits stay fixed across shots; full-body shots include the feet; group shots respect the height ladder (195 / 190 / 189 / 188 cm). The roaming game characters use a single chibi style, never mixed with photoreal cuts.
- **Palette:** member flower colours (hydrangea `#7C8FD6`, camellia `#BE1E4A`, lily ivory `#F2EFE6` / wine `#7A1A2C`, trumpet vine `#E8743B`), void black `#0B0D12`; water world `#EFA8C2 #9FD6C8 #82BDE0 #B9A5DD #F6D98C` + pearl; the day sky is an overcast, just-after-rain gradient from `#B0C2D3` to `#E0E1E0` with cool shadows.
- **Workflow:** empty background plates first → bridge shots reviewed as contact sheets → characters → transition motion last. Versions stack as `_v1`, `_v2`; good originals are never overwritten; brightness and contrast are measured at every step.
