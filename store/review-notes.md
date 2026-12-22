# Вместе (Vmeste) — App Review notes

Paste the English block below into App Store Connect → version 1.0 → **App Review Information**.
Подготовка демо-аккаунта — в разделе «Как подготовить демо-аккаунт» ниже; без неё заполнять поля рано.

## Sign-in information

Обычные пользователи входят по одноразовому коду из письма, а ревьюер не может получить письмо. Для него есть **демо-аккаунт**: вместо кода из письма приложение принимает код доступа (пароль), но только для одной демо-почты.

| Field in App Store Connect | Value |
|---|---|
| Sign-in required | **Yes** |
| User name | `[DEMO_EMAIL]` — демо-почта, она же `EXPO_PUBLIC_DEMO_EMAIL` |
| Password | `[DEMO_ACCESS_CODE]` — длинный случайный код доступа, **не** `123456` |

Contact: deckkk491-creator, deckkk491@gmail.com, phone: `[+7 XXX XXX-XX-XX]`

---

## Notes (paste as is, fill in the brackets)

```
Hello, and thank you for reviewing Vmeste («Вместе», Russian for "together"). The app's interface is in Russian; button names are given below in Russian with an English gloss.

Vmeste is a private shared planner for couples and families.

SIGN-IN
Regular users sign in by email code or link. Reviewers do not need mailbox access.
Use the credentials provided in the Sign-in Information fields.
On the first screen enter the email and tap «Получить письмо» (Get email). No email is sent for this account. On the next screen type the access code into «Код доступа» (Access code) and tap «Войти» (Sign in).

The reviewer belongs to «Аня и Миша (демо)», a sample space with two members.

INVITE-CODE FLOW
Spaces are private and invite-only. A member creates a space, the app shows an invite code, and the other person enters this code in the app to join.
To test joining, enter this invite code: [DEMO_INVITE_CODE]
Path: «Мы» tab → «Настройки» (Settings) → «Добавить ещё пространство» (Add another space) → enter the code → «Присоединиться» (Join). You can also create a new space there and see its invite code. The code of the current space can be replaced in Settings with «Сменить код» (Change code); the old code stops working immediately.

FEATURES TO CHECK
- Add an item in any section (for example a movie) and like an item.
- Wishlists («Мы» tab → «Вишлисты»): open the other member's wishlist and tap «Я подарю» (I'll gift this). This mark is hidden from the wishlist owner.
- Savings jar («Копилка»): a manual tracker only. The app does not process payments or connect to banks.
- «Мы» → «Правило 2-2-2»: set a schedule for dates and trips. Notifications are local.
- «Календарь» tab: shared events, tasks («Я сделаю», I'll do it, to take a task) and important dates. The optional switch «Добавлять в календарь iPhone» (Add to iPhone Calendar) writes events to a separate «Вместе» calendar on the device; calendar permission is asked only when the user turns it on.
- There is no chat or messaging feature. Members share planning content only (lists, events, photos attached to entries).
- Budget («Мы» → «Бюджет»): members can enter amounts manually or use the camera to scan a receipt QR code for its amount, date and time. No bank connection is needed.
- Photos: members can choose a library image or use the camera to attach a picture to an entry.
- Event reminders and work schedules are available in the calendar. Reminders use local notifications.

ACCOUNT DELETION
«Мы» tab → «Настройки» (Settings) → «Удалить аккаунт» (Delete account) → confirm. This permanently deletes the account, profile, likes, wishlist and uploaded files of the user (Guideline 5.1.1(v)). Shared entries that the user added to a space (movies, recipes, events, savings) stay for the remaining member without the user's name.

USER-GENERATED CONTENT
Content is visible only to members of the same private space, who joined by an invite code they received from someone they know (typically a partner or family). There is no public feed, no chat and no way to find or message strangers. Safeguards:
- Any member can leave a space at any time («Настройки» → «Выйти из пространства»), which immediately stops all contact.
- The space owner can remove a member («Настройки» → «Участники» → «Исключить») and can change the invite code.
- Abuse can be reported to the developer (deckkk491@gmail.com) from the Support page.

DATA
Data is stored in Supabase (EU region). No ads, no analytics, no tracking, no in-app purchases.

Contact: deckkk491@gmail.com
```

---

## Как подготовить демо-аккаунт

Всё делается один раз; повторять нужно только пункт 4, если ревьюер удалит аккаунт.

1. **Придумайте почту и код доступа.** Используйте отдельный адрес под вашим контролем. Код доступа: 20+ случайных символов (менеджер паролей), нигде больше не используйте.
2. **Разрешите эти почты.** Новые аккаунты принимаются только с российской почтой (миграция 0007). Если демо-почты другие, сначала внесите их в исключения в SQL Editor: `insert into public.signup_allowed_emails (email, note) values ('почта-ревьюера', 'демо Apple'), ('почта-партнёра', 'демо Apple');` Ревьюер входит по коду доступа, поэтому ограничение его вход не затрагивает.
   **Создайте двух пользователей** в Supabase: *Authentication → Users → Add user → Create new user*, отметьте *Auto Confirm User*.
   - ревьюер: почта из п. 1 и код доступа как пароль;
   - партнёр: любая почта, к которой у вас есть доступ, пароль любой.
3. **Заполните пространство.** В SQL Editor откройте `supabase/demo/seed_demo.sql`, впишите две почты в начале и нажмите **Run**. Внизу появится таблица: код у строки «Запасное пространство для проверки кода» подставьте вместо `[DEMO_INVITE_CODE]`. Скрипт можно запускать повторно: демо-пространство пересоздаётся, а код запасного остаётся прежним.
4. **Если ревьюер удалил аккаунт.** Создайте пользователя заново (п. 2, та же почта и тот же код доступа) и снова запустите скрипт.
5. **Включите демо-вход в сборке.** Переменная окружения с демо-почтой должна быть задана до сборки:
   ```bash
   eas env:create --name EXPO_PUBLIC_DEMO_EMAIL --value <демо-почта> --environment production --environment preview --visibility plaintext
   ```
   Для проверки в Expo Go добавьте строку `EXPO_PUBLIC_DEMO_EMAIL=<демо-почта>` в `.env`. Без этой переменной демо-входа в приложении нет. Сама почта попадает в сборку и видна, а код доступа нигде в приложении не хранится: он только в Supabase и в App Store Connect.
6. **Заполните App Store Connect:** поля *User name* и *Password* из таблицы выше и блок Notes с кодом [DEMO_INVITE_CODE]. Контактный телефон укажите отдельно. Для демо используйте только выделенные аккаунты. Скрипт остановится при обнаружении других пространств у них.
7. **После одобрения** можно убрать переменную из следующих сборок и удалить демо-пользователей: тогда демо-вход исчезнет.

Проверка перед отправкой: поставьте сборку через TestFlight на чистый телефон, войдите демо-почтой и кодом доступа, убедитесь, что во всех вкладках есть данные, затем вступите в запасное пространство по коду.

## Checklist before submitting

- [ ] Demo login works from a clean TestFlight install (email + access code, no email needed) and every tab shows sample data.
- [ ] The demo invite code from the seed script is in the Notes and the join flow works with it.
- [ ] Account deletion is easy to find («Мы» → «Настройки» → «Удалить аккаунт») and actually deletes data.
- [ ] Notification permission is asked when enabling reminders or the 2-2-2 rule.
- [ ] Calendar permission is asked only when the user turns on «Добавлять в календарь iPhone»; check the photo picker, camera capture and receipt scanning separately.
- [ ] Recipe links open in Safari / SFSafariViewController.
- [ ] Privacy Policy URL is also linked inside the app (Settings/Profile).
- [ ] UGC (Guideline 1.2): leaving a space, removing a member and contacting support about abuse are all in place and listed in the Notes.
- [ ] Verify the iOS build offers only first-party email login. Yandex ID stays on Android (Guideline 4.8).
- [ ] `exp://**` removed from Redirect URLs in Supabase before release.
- [ ] No placeholder text or debug screens in the build.
