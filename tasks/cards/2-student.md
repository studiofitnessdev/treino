# Student
The app students use on their phones. Prototype: https://claude.ai/artifact/M8nQzLAyM3RBKMRY4tM34T

## S-01 · Login screen
status: review
needs: F-04, F-09
size: S

- [x] Username and password, with "Mostrar" and "Ocultar"
- [x] The keyboard's "Ir" key logs in
- [x] "Continuar conectado neste celular"
- [x] Clear messages for wrong password and no internet
- [x] Deactivated student: kind "acesso pausado" message with a WhatsApp button, only after the right password
- [x] Same message for a deactivated student who was still logged in
- [x] The database also refuses a deactivated student's data, not just the screen

## S-02 · "Esqueci minha senha"
status: review
needs: S-01, F-16
size: S

- [x] Opens WhatsApp with the gym's number and a ready message

## S-03 · Change my password
status: review
needs: S-01
size: S

Students start with a password the gym gave them. Designed: "Primeiro acesso" and "Mudar minha senha".

- [x] Designed
- [x] The first login offers it, and "Agora não" skips it
- [x] Yellow banner on Hoje, with "Criar minha senha", until the gym's password is changed
- [x] The banner comes back when a teacher creates a new password
- [x] The server allows a new password without the current one only while the gym's password is in use
- [x] In Ajustes, asks for the current password, checked by the server
- [x] New password in one visible field, at least 6 letters or numbers
- [x] Change password and stay logged in

## S-04 · Menu and moving between screens
status: review
needs: S-01
size: M

- [x] Three tabs: Hoje, Meus treinos, Frequência
- [x] Forward slides one way, back slides the other
- [x] The phone's back button works, and never loses a workout

## S-05 · Hoje
status: review
needs: S-04, S-06
size: M

- [x] Greeting by time of day, with the student's name and the date
- [x] Today's workout: name, muscles, minutes, pictures
- [x] "Começar treino", or "Continuar treino" with "3 de 6 exercícios feitos"
- [x] "Fazer outro treino" opens Meus treinos
- [x] "8 treinos em dezembro" opens Frequência

## S-06 · Load the student's plan
status: review
needs: F-07, F-18
size: M

- [x] Current plan with days, exercises, tips and last weights
- [x] Next workout chosen automatically
- [x] Workout time estimated from sets and rest

## S-07 · Student without a plan
status: review
needs: S-05
size: S

- [x] Designed
- [x] Friendly message with a button to talk to the teacher, on Hoje and Meus treinos

## S-08 · Meus treinos
status: review
needs: S-04, S-06
size: M

- [x] One tab per workout, with a "É o seu próximo treino" mark
- [x] Exercise list with picture and "3 × 10 a 12"
- [x] Start button always in view; says "Continuar" if half done
- [ ] Works with day names that aren't letters

## S-09 · Exercise details
status: review
needs: S-08
size: S

- [x] Animation, sets, reps or time, rest, technique and tip
- [x] "Seus pesos": simple line chart of the last 6 weights, and "Você subiu 5 kg desde 01/12"
- [x] Hidden for exercises without weight

## S-10 · Exercise screen
status: review
needs: S-06, F-12
size: L

The main screen: one exercise at a time.

- [x] Animation, name, reps or time, rest, technique and the teacher's tip
- [x] Sets shown as dots; progress bar with "3 de 6"
- [x] Between exercises only the content moves, starting from the top
- [x] The next animation is loaded in advance
- [x] Fits on a small phone with large text

## S-11 · Mark sets
status: review
needs: S-10
size: M

- [x] "Terminei a 2ª série" as the main button
- [x] "Terminei todas as séries", hidden on the last set
- [x] An accidental double tap marks only one set
- [x] Each set is saved at once, so closing the app loses nothing

## S-12 · Weight
status: review
needs: S-10
size: M

- [x] − and + change 1 kg; holding changes it fast
- [x] Starts from the last weight used and shows "antes 30 kg"
- [x] Saved automatically to the student's account
- [x] Hidden for exercises without weight

## S-13 · Rest timer
status: review
needs: S-11
size: M

- [ ] Ring and countdown, right even after the phone locks
- [ ] Vibrates at the end; iPhones don't vibrate from a web page, so test a sound there
- [x] "+15 segundos", "Já descansei" and what comes next, with picture
- [x] No rest screen when the plan has no rest
- [x] Main button in the same place as on the exercise screen
- [ ] Screen stays on during the workout, if the phone allows it

## S-14 · Swap the exercise order
status: review
needs: S-10
size: S

- [x] "Trocar" lists what is left; no reason asked
- [x] The swapped exercise keeps its sets and comes back later
- [x] Hidden when only one exercise is left

## S-15 · Pause and continue
status: review
needs: S-11
size: M

- [x] "Pausar" goes to Hoje and keeps everything
- [x] Starting another workout keeps the first one saved
- [x] Continues on another phone with the same login

## S-16 · Close half-done workouts at the end of the day
status: review
needs: S-15
size: M

- [x] With at least one set done, it is saved and counts in the month
- [x] With none, it is discarded
- [x] Works even if the student never opens the app again
- [x] Next time starts fresh

## S-17 · Finish at any time
status: review
needs: S-11
size: M

- [x] "Terminar treino" on the exercise and rest screens
- [x] Confirmation with the waving figure and one dot per exercise
- [x] With zero sets, explains kindly that it won't count
- [x] Finishing advances to the next workout

## S-18 · Finish screen
status: review
needs: S-17, F-18
size: L

- [x] Front and back figure coloured by sets: 1–2, 3–4, 5–6, 7+
- [x] The figure is a man or a woman: the sex the teacher registered, unless the student changed it in Ajustes (S-21)
- [x] The small waving figure matches
- [x] Calm or sweaty face, the day's highlight, and sets per muscle
- [x] Muscles light up in order; confetti plays once, smaller if partial
- [x] "Voltar ao início" always in view

## S-19 · "Como foi o treino?"
status: review
needs: S-18
size: S

- [x] Leve, Bom or Pesado, saved with the workout
- [x] Optional; the teacher sees it in T-19

## S-20 · Frequência
status: review
needs: S-17, F-16
size: M

- [x] Calendar with trained days and today marked
- [x] Month arrows, with the number of workouts per month

## S-21 · Ajustes: letter size, colours, figure, password
status: review
needs: F-04
size: S

Opened by the "Ajustes" button at the top of Hoje.

- [x] Designed
- [x] Letter size: Normal, Grande
- [x] Colours: Claro, Escuro, Igual ao celular
- [x] "Corpo do desenho": Homem or Mulher, starting from the registered sex and saved to the account
- [x] Changes show at once on the same screen
- [x] Letter size and colours remembered on the phone

## S-22 · Talk to the teacher
status: review
needs: S-05, F-16
size: S

- [x] "Dúvida? Fale com o professor" opens WhatsApp with the gym's number

## S-23 · Log out
status: review
needs: S-21
size: S

- [x] "Sair da conta" is in Ajustes and needs a second tap
- [x] Clears the student's data from the phone; warns if something wasn't sent yet

## S-24 · Works without internet
status: doing
needs: S-15
size: L

Gym signal can be bad. A workout must never stop because of it.

- [x] App opens and today's workout runs offline
- [x] Sets, weights and finished workouts are sent when the signal returns, never twice
- [ ] Today's animations are saved on the phone

An animation is kept after it is seen once. Without signal, a new one shows its still picture, if a list already showed it.

## S-25 · When the teacher sends a new plan
status: review
needs: S-15, T-13
size: M

- [x] New plan appears the next time the app opens
- [x] A workout in progress finishes with the old plan
- [x] Past workouts and weights stay

## S-26 · Install on the home screen
status: doing
needs: S-04
size: S

- [ ] Icon, name and full screen on Android and iPhone
- [ ] Simple instructions with pictures, for each one

Icon and install file are in. Not tried on a phone yet.

## S-27 · Test with older students
status: todo
labels: owner
needs: S-18, S-20, S-24
size: M

- [ ] Two or three students do a real workout without help
- [ ] Screen reader and very large text checked
- [ ] An old, cheap phone still feels fluid
- [ ] Write down where they got stuck, and add cards
