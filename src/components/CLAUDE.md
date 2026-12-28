# Componenten en het design system

- Styling is CSS Modules naast het component, over het design system in
  `src/app/tokens/` (`colors`, `type`, `sizes`, `borders`, `animation`), `reset.css` en
  `elements.css`. Gebruik de tokens; voer geen losse waarden in voor kleur, spacing of radius.
- Waarvoor de tokens en componenten dienen (de betekenis van elke kleur, welk component wanneer,
  de schrijfstijl van UI-tekst) staat in `docs/huisstijl.md`; de korte regels laden vanzelf uit
  `.claude/rules/huisstijl.md`.
- De tokens, `reset.css` en `elements.css` zijn overgenomen uit de bestaande Language
  Buddy-app en zijn nu van deze app zelf.
- `language-buddy.tsx` bezit de session reducer, rendert per phase en geeft state als props
  door. Alleen de leaf controls (`ComposingControls`, `IdleControls`, `ErrorControls`, de
  dev-only `StateStepper`) sturen acties via `useSessionDispatch()`; schermen en de
  onderdelen eronder krijgen state en callbacks als props en houden zelf geen sessiestate
  bij (zie de balans, § 2 en § 3). `NoAccessScreen` staat daarbuiten: zonder link-cookie
  rendert `src/app/page.tsx` dat scherm in plaats van `LanguageBuddy`, en het heeft geen state.
- De Safari/iPhone-regels in `.claude/rules/safari-ios.md` gelden voor alles hier.
- Verschillende keuzes lijken willekeurig en zijn bewust (geen Stop-knop, `editing` als eigen
  state, het live transcript buiten de thread, de key op positie van de AI-bubbel, Reply die alleen bij afkappen audio ontgrendelt, geen Try again bij een weigering). De redenering staat in het grootboek: PDR-003 (Een set bediening zonder stop), ADR-006 (`editing` is een eigen beurtstatus met `draftBeforeEdit`), ADR-031 (De AI-bubbel blijft één element, van wachten tot antwoord), ADR-032 (Reply ontgrendelt audio alleen bij afkappen), PDR-023 (Wat een gast ziet zonder toegang, boven de limiet of na K beurten) en, voor de rest, `docs/index.yml`.
