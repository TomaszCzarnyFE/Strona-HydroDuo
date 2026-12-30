// Ustawienia formularza. Dane kontaktowe widoczne na stronie są w index.html.
window.FIRMA = {
  email: "kontakt.hydroduo@gmail.com",
  // Web3Forms przekazuje wiadomości z formularza na skrzynkę, na którą założono klucz (klucz jest jawny, to nie hasło).
  // Pusty formularzUrl = formularz otwiera program pocztowy klienta z gotową wiadomością.
  formularzUrl: "https://api.web3forms.com/submit",
  formularzKlucz: "43b4af48-a646-4cb8-b008-eba49a4e7a85",
  // Zapas: gdy Web3Forms zawiedzie, wiadomość idzie przez FormSubmit. Pusty = bez zapasu.
  formularzZapas: "https://formsubmit.co/ajax/kontakt.hydroduo@gmail.com"
};
