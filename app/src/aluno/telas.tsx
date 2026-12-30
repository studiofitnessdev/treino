// The screens, as approved in the prototype. What they show and do comes from `v` (see aluno.tsx).
import { Fragment } from 'preact';
import type { V } from './aluno';

export const Entrar = ({ v }: { v: V }) => (
  <>
    {v.isLogin && (
      <>
        <form
          onSubmit={v.submitLogin}
          class={`${v.enter} scroll`}
          style="flex: 1; overflow-y: auto; padding: 36px 24px 24px; display: flex; flex-direction: column; gap: 22px"
        >
          <div style="text-align: center; font-size: 34px; font-weight: 700; letter-spacing: 0.02em; line-height: 1">
            STUDIO <span style="color: var(--redtext)">FITNESS</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px">
            <h1 style="margin: 0; font-size: calc(30px * var(--s)); line-height: 1.2">Olá! Entre para ver seu treino.</h1>
            <p style="margin: 0; font-size: calc(19px * var(--s)); color: var(--muted); line-height: 1.4">Use o usuário e a senha da recepção.</p>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px">
            <label for="sf-user" style="font-size: calc(20px * var(--s)); font-weight: 700">
              Seu usuário
            </label>
            <input
              id="sf-user"
 name="username" value={v.user} onInput={v.setUser} autocapitalize="none" autocorrect="off" spellcheck={false}
              autocomplete="username"
              placeholder="ex.: maria.silva"
              style="height: 56px; box-sizing: border-box; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); padding: 0 18px; font-size: calc(21px * var(--s))"
            />
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px">
            <label for="sf-pass" style="font-size: calc(20px * var(--s)); font-weight: 700">
              Sua senha
            </label>
            <div style="display: flex; gap: 10px">
              <input
                id="sf-pass"
 value={v.pass} onInput={v.setPass}
                type={v.passType}
                autocomplete="current-password"
                style="flex: 1; min-width: 0; height: 56px; box-sizing: border-box; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); padding: 0 18px; font-size: calc(21px * var(--s))"
              />
              <button
                type="button"
                onClick={v.togglePass}
                aria-pressed={v.showPass}
                style="height: 56px; min-width: 96px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(18px * var(--s)); font-weight: 700"
              >
                {v.passLabel}
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={v.toggleStay}
            aria-pressed={v.stay}
            style="display: flex; align-items: center; gap: 14px; background: none; border: none; padding: 0; color: var(--text); text-align: left; min-height: 48px"
          >
            <span
              style={`width: 36px; height: 36px; flex: none; border-radius: 10px; border: 2px solid ${v.stayBorder}; background: ${v.stayBg}; display: flex; align-items: center; justify-content: center`}
            >
              {v.stay && (
                <>
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    stroke-width="3.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path class="draw" style="animation-delay: 0s" d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </>
              )}
            </span>
            <span style="font-size: calc(19px * var(--s)); line-height: 1.3">Continuar conectado neste celular</span>
          </button>
          {v.loginErr && (<div role="alert" style="font-size: calc(19px * var(--s)); font-weight: 700; color: var(--redtext); line-height: 1.35">{v.loginErr}</div>)}
<button
            type="submit"
            style="height: 60px; border-radius: 16px; border: none; background: var(--red); color: #fff; font-size: calc(22px * var(--s)); font-weight: 700"
          >
            {v.busy ? 'Entrando…' : 'Entrar'}
          </button>
          <button
            type="button"
            onClick={v.toggleForgot}
            style="background: none; border: none; color: var(--redtext); font-size: calc(19px * var(--s)); font-weight: 700; text-decoration: underline; min-height: 48px"
          >
            Esqueci minha senha
          </button>
          {v.forgot && (
            <>
              <div
                class="pi"
                style="background: var(--card); border: 2px solid var(--line); border-radius: 16px; padding: 18px; display: flex; flex-direction: column; gap: 14px"
              >
                <p style="margin: 0; font-size: calc(19px * var(--s)); line-height: 1.4">
                  Sem problema. Fale com a recepção: eles criam uma senha nova para você na hora.
                </p>
                <a
                  href={v.wa.senha} target="_blank" rel="noopener noreferrer"
                  style="height: 52px; border-radius: 14px; background: var(--ok); color: #fff; display: flex; align-items: center; justify-content: center; gap: 10px; font-size: calc(19px * var(--s)); font-weight: 700; text-decoration: none"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" />
                  </svg>
                  Chamar a recepção no WhatsApp
                </a>
              </div>
            </>
          )}
          
        </form>
      </>
    )}
  </>
);

export const AcessoPausado = ({ v }: { v: V }) => (
  <>
    {v.isOff && (
      <>
        <div class={`${v.enter} scroll`} style="flex: 1; overflow-y: auto; padding: 36px 24px 24px; display: flex; flex-direction: column; gap: 22px">
          <div style="text-align: center; font-size: 34px; font-weight: 700; letter-spacing: 0.02em; line-height: 1">
            STUDIO <span style="color: var(--redtext)">FITNESS</span>
          </div>
          <div
            role="status"
            style="background: var(--card); border: 1px solid var(--line); border-radius: 22px; padding: 26px 22px 22px; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center"
          >
            <svg width="76" height="92" viewBox="0 0 76 92" aria-hidden="true" style="flex: none">
              <path class="hair" d={v.bd.miniHair} />
              <path class="msil" d="M18 92 Q18 52 38 50 Q58 52 58 92 Z" />
              <ellipse class="msil" cx="19" cy="72" rx="5" ry="13" transform="rotate(10 19 72)" />
              <g class="wave">
                <ellipse class="msil" cx="58.5" cy="46" rx="5" ry="13" transform="rotate(26 58.5 46)" />
                <circle class="msil" cx="64.5" cy="32.5" r="5.5" />
              </g>
              <circle class="msil" cx="38" cy="25" r="16" />
              <path class="hair" d="M22.5 22 Q22 8.5 38 9 Q54 8.5 53.5 22 Q50 14.5 43 16 Q36 13 30.5 16.5 Q26 18 22.5 22 Z" />
              <circle class="eye" cx="32.5" cy="26" r="2" />
              <circle class="eye" cx="43.5" cy="26" r="2" />
              <circle class="cheek" cx="28.5" cy="31" r="2.8" />
              <circle class="cheek" cx="47.5" cy="31" r="2.8" />
              <path class="mouth" style="display: inline" d="M33.5 32 Q38 36.5 42.5 32" />
              <circle class="mouthf" style="display: none" cx="38" cy="33.5" r="2.4" />
              <path class="sweat" style="display: inline" d="M57 12 Q60.2 17.4 57 19.2 Q53.8 17.4 57 12 Z" />
            </svg>
            <h1 style="margin: 0; font-size: calc(28px * var(--s)); line-height: 1.2">Sentimos sua falta, {v.who}!</h1>
            <p style="margin: 0; font-size: calc(20px * var(--s)); line-height: 1.4">Seu acesso está pausado. Fale com a gente para voltar a treinar.</p>
            <p style="margin: 0; font-size: calc(18px * var(--s)); line-height: 1.4; color: var(--muted)">Seus treinos e pesos estão guardados.</p>
            <a
              href={v.wa.voltar} target="_blank" rel="noopener noreferrer"
              style="align-self: stretch; margin-top: 6px; min-height: 60px; border-radius: 16px; background: var(--ok); color: #fff; display: flex; align-items: center; justify-content: center; gap: 10px; font-size: calc(20px * var(--s)); font-weight: 700; text-decoration: none"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" />
              </svg>
              Falar com a academia
            </a>
          </div>
          <button
            type="button"
            onClick={v.offBack}
            style="min-height: 48px; background: none; border: none; color: var(--text); font-size: calc(19px * var(--s)); text-decoration: underline"
          >
            Entrar com outro usuário
          </button>
        </div>
      </>
    )}
  </>
);

export const Hoje = ({ v }: { v: V }) => (
  <>
    {v.isHome && (
      <>
        <div class={`${v.enter} scroll`} style="flex: 1; overflow-y: auto; padding: 28px 20px 24px; display: flex; flex-direction: column; gap: 20px">
          <div>
            <div style="display: flex; align-items: flex-start; gap: 10px">
              <h1 style="flex: 1; min-width: 0; margin: 0; font-size: calc(32px * var(--s)); line-height: 1.15">
                {v.greeting}, {v.who}!
              </h1>
              <button
                onClick={v.goSet}
                style="flex: none; min-height: 48px; padding: 0 12px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(17px * var(--s)); font-weight: 700; display: flex; align-items: center; gap: 6px"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
                  <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
                  <circle cx="16" cy="7" r="2.8" />
                  <circle cx="8" cy="17" r="2.8" />
                </svg>
                Ajustes
              </button>
            </div>
            <p style="margin: 6px 0 0; font-size: calc(19px * var(--s)); color: var(--muted)">{v.todayLabel}</p>
          </div>
          {v.tempPw && (
            <>
              <div
                role="region"
                aria-label="Aviso sobre a senha"
                style="background: #FFD84D; color: #2B2200; border-radius: 18px; padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 12px"
              >
                <div style="display: flex; align-items: center; gap: 12px">
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                    style="flex: none"
                  >
                    <rect x="5" y="11" width="14" height="9" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                  <span style="font-size: calc(20px * var(--s)); font-weight: 700; line-height: 1.3">Você ainda usa a senha da recepção</span>
                </div>
                <button
                  onClick={v.newPw}
                  style="min-height: 52px; border-radius: 14px; border: none; background: #2B2200; color: #fff; font-size: calc(20px * var(--s)); font-weight: 700"
                >
                  Criar minha senha
                </button>
              </div>
            </>
          )}
          {v.refused > 0 && <p role="status" style="margin: 0; font-size: calc(17px * var(--s)); color: var(--redtext)">Um treino não pôde ser guardado. Confira a data e a hora do celular e avise a recepção.</p>}
          {v.unsent > 0 && <p role="status" style="margin: 0; font-size: calc(17px * var(--s)); color: var(--muted)">{v.unsent === 1 ? 'Falta enviar 1 treino. Vai sozinho quando houver internet.' : `Faltam enviar ${v.unsent} treinos. Vão sozinhos quando houver internet.`}</p>}
          {v.noPlan && (
            <>
              <div style="background: var(--card); border: 1px solid var(--line); border-radius: 22px; padding: 22px; display: flex; flex-direction: column; gap: 18px">
                <div style="display: flex; align-items: center; gap: 16px">
                  <svg width="76" height="92" viewBox="0 0 76 92" aria-hidden="true" style="flex: none">
                    <path class="hair" d={v.bd.miniHair} />
                    <path class="msil" d="M18 92 Q18 52 38 50 Q58 52 58 92 Z" />
                    <ellipse class="msil" cx="19" cy="72" rx="5" ry="13" transform="rotate(10 19 72)" />
                    <g class="wave">
                      <ellipse class="msil" cx="58.5" cy="46" rx="5" ry="13" transform="rotate(26 58.5 46)" />
                      <circle class="msil" cx="64.5" cy="32.5" r="5.5" />
                    </g>
                    <circle class="msil" cx="38" cy="25" r="16" />
                    <path class="hair" d="M22.5 22 Q22 8.5 38 9 Q54 8.5 53.5 22 Q50 14.5 43 16 Q36 13 30.5 16.5 Q26 18 22.5 22 Z" />
                    <circle class="eye" cx="32.5" cy="26" r="2" />
                    <circle class="eye" cx="43.5" cy="26" r="2" />
                    <circle class="cheek" cx="28.5" cy="31" r="2.8" />
                    <circle class="cheek" cx="47.5" cy="31" r="2.8" />
                    <path class="mouth" style="display: inline" d="M33.5 32 Q38 36.5 42.5 32" />
                    <circle class="mouthf" style="display: none" cx="38" cy="33.5" r="2.4" />
                    <path class="sweat" style="display: inline" d="M57 12 Q60.2 17.4 57 19.2 Q53.8 17.4 57 12 Z" />
                  </svg>
                  <h2 style="margin: 0; font-size: calc(26px * var(--s)); line-height: 1.2">Seu treino está quase pronto</h2>
                </div>
                <p style="margin: 0; font-size: calc(20px * var(--s)); line-height: 1.4; color: var(--muted)">
                  O professor vai montar um treino só para você. Quando ficar pronto, ele aparece aqui.
                </p>
                <a
                  href={v.wa.treino} target="_blank" rel="noopener noreferrer"
                  style="min-height: 60px; border-radius: 16px; background: var(--ok); color: #fff; display: flex; align-items: center; justify-content: center; gap: 10px; font-size: calc(20px * var(--s)); font-weight: 700; text-decoration: none"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" />
                  </svg>
                  Falar com o professor
                </a>
              </div>
            </>
          )}
          {v.hasPlan && (
            <>
              <div style="background: var(--card); border-radius: 22px; padding: 22px; display: flex; flex-direction: column; gap: 16px; border: 1px solid var(--line)">
                <div>
                  <div style="font-size: calc(40px * var(--s)); font-weight: 700; line-height: 1.05">{v.cur.title}</div>
                  <div style="font-size: calc(20px * var(--s)); color: var(--muted); margin-top: 6px">{v.cur.line}</div>
                </div>
                <div style="display: flex; gap: 6px">
                  {v.cur.thumbs.map((th, thI) => (
                    <Fragment key={thI}>
                      <div style="flex: 1 1 0; min-width: 0; max-width: 52px; aspect-ratio: 1; border-radius: 10px; background: #fff; border: 1px solid var(--line); overflow: hidden; display: flex; align-items: center; justify-content: center">
                        {th.hasImg && (
                          <>
                            <img src={th.img} onError={v.imgFail} alt="" loading="lazy" decoding="async" style="width: 100%; height: 100%; object-fit: cover" />
                          </>
                        )}
                        {th.noImg && (
                          <>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#777" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                              <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
                            </svg>
                          </>
                        )}
                      </div>
                    </Fragment>
                  ))}
                </div>
                <button
                  onClick={v.startWorkout}
                  style="height: 60px; border-radius: 16px; border: none; background: var(--red); color: #fff; font-size: calc(22px * var(--s)); font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 12px"
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
                    <path d="M7 4.5v15l13-7.5z" />
                  </svg>
                  {v.startLabel}
                </button>
                <button
                  onClick={v.goPlans}
                  style="min-height: 52px; background: none; border: none; color: var(--text); font-size: calc(19px * var(--s)); text-decoration: underline"
                >
                  Fazer outro treino
                </button>
              </div>
              <button
                onClick={v.goCal}
                style="min-height: 56px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 10px 16px 10px 20px; display: flex; align-items: center; gap: 12px; text-align: left; color: var(--text)"
              >
                <span style="flex: 1; font-size: calc(20px * var(--s)); font-weight: 700">{v.monthLine}</span>
                <svg
                  class="chev"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke-width="2.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                  style="flex: none"
                >
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <a
                href={v.wa.treino} target="_blank" rel="noopener noreferrer"
                style="min-height: 52px; border-radius: 14px; border: 2px solid var(--line); display: flex; align-items: center; justify-content: center; gap: 10px; font-size: calc(19px * var(--s)); font-weight: 700; text-decoration: none; color: var(--text)"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" />
                </svg>
                Dúvida? Fale com o professor
              </a>
            </>
          )}
        </div>
      </>
    )}
  </>
);

export const Exercicio = ({ v }: { v: V }) => (
  <>
    {v.isEx && (
      <>
        <div class={v.enter} style="flex: 1; min-height: 0; display: flex; flex-direction: column">
          <div class="topo" style="display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 8px; gap: 12px">
            <button
              onClick={v.goHome}
              style="min-height: 48px; padding: 0 14px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(18px * var(--s)); font-weight: 700; display: flex; align-items: center; gap: 6px"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
              Pausar
            </button>
            <button
              onClick={v.askEnd}
              style="min-height: 48px; padding: 0 14px; border-radius: 14px; border: 2px solid var(--red); background: var(--card); color: var(--redtext); font-size: calc(18px * var(--s)); font-weight: 700; display: flex; align-items: center; gap: 6px"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="5" y="5" width="14" height="14" rx="2" />
              </svg>
              Terminar treino
            </button>
          </div>
          <div style="display: flex; align-items: center; gap: 6px; padding: 4px 16px 10px">
            {v.segs.map((sg, sgI) => (
              <Fragment key={sgI}>
                <span class="seg" style={`flex: 1; height: 8px; border-radius: 4px; background: ${sg.bg}`} />
              </Fragment>
            ))}
            <span style="flex: none; margin-left: 6px; font-size: calc(17px * var(--s)); font-weight: 700">
              {v.doneCount} de {v.cur.count}
            </span>
          </div>
          <div ref={v.exRef} class="scroll" style="flex: 1; overflow-x: hidden; overflow-y: auto">
            <div class={v.exAnim} style="padding: 4px 20px 16px; display: flex; flex-direction: column; gap: 12px">
              <div style="background: #fff; border-radius: 20px; border: 1px solid var(--line); height: min(200px, 28dvh); flex: none; display: flex; align-items: center; justify-content: center; overflow: hidden">
                {v.ex.hasImg && (
                  <>
                    <img src={v.ex.img} onError={v.imgFail} alt={`Animação mostrando como fazer ${v.ex.name}`} style="height: 100%; width: 100%; object-fit: contain" />
                  </>
                )}
                {v.ex.noImg && (
                  <>
                    <span style="font-size: 18px; color: #555">Animação do exercício</span>
                  </>
                )}
              </div>
              <div class="titulo" style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 10px">
                <h1 style="flex: 1 1 0; min-width: min-content; max-width: 100%; margin: 0; font-size: calc(28px * var(--s)); line-height: 1.15">{v.ex.name}</h1>
                {v.canSwap && (
                  <>
                    <button
                      onClick={v.goSwap}
                      style="flex: none; min-height: 48px; padding: 0 14px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(17px * var(--s)); font-weight: 700; display: flex; align-items: center; gap: 6px"
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.4"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" />
                      </svg>
                      Trocar
                    </button>
                  </>
                )}
              </div>
              <div style="background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 12px 16px; display: flex; justify-content: space-between; gap: 10px">
                <div>
                  <div style="font-size: calc(16px * var(--s)); color: var(--muted)">{v.ex.repsLabel}</div>
                  <div style="font-size: calc(26px * var(--s)); font-weight: 700; line-height: 1.2">{v.ex.repsShort}</div>
                </div>
                <div>
                  <div style="font-size: calc(16px * var(--s)); color: var(--muted)">Descanso</div>
                  <div style="font-size: calc(26px * var(--s)); font-weight: 700; line-height: 1.2">{v.ex.restShort}</div>
                </div>
                <div>
                  <div style="font-size: calc(16px * var(--s)); color: var(--muted)">Séries</div>
                  <div role="img" aria-label={v.setsAria} style="display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px">
                    {v.dots.map((d, dI) => (
                      <Fragment key={dI}>
                        <span
                          class={d.cls}
                          style={`width: 24px; height: 24px; box-sizing: border-box; border-radius: 12px; border: 2.5px solid ${d.border}; background: ${d.bg}; color: #fff; display: flex; align-items: center; justify-content: center`}
                        >
                          {d.done && (
                            <>
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="3.6"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M5 12.5l4.5 4.5L19 7.5" />
                              </svg>
                            </>
                          )}
                        </span>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </div>
              {v.ex.hasTech && (
                <>
                  <div style="font-size: calc(20px * var(--s)); color: var(--redtext); font-weight: 700">Técnica: {v.ex.tech}</div>
                </>
              )}
              {v.ex.hasTip && (
                <>
                  <div style="background: var(--tip); color: var(--tiptext); border-radius: 16px; padding: 12px 16px; display: flex; gap: 10px; align-items: flex-start">
                    <svg
                      width="26"
                      height="26"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2.2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                      style="flex: none; margin-top: 2px"
                    >
                      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
                    </svg>
                    <span style="font-size: calc(20px * var(--s)); line-height: 1.35">
                      <span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap">Dica do professor: </span>
                      {v.ex.tip}
                    </span>
                  </div>
                </>
              )}
              {v.ex.hasLoad && (
                <>
                  <div style="background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 12px; display: flex; align-items: center; gap: 10px">
                    <button
                      onClick={v.wMinus.tap}
                      onPointerDown={v.wMinus.down}
                      onPointerUp={v.holdEnd}
                      onPointerLeave={v.holdEnd}
                      onPointerCancel={v.holdEnd}
                      onContextMenu={v.noMenu}
                      aria-label="Diminuir 1 quilo"
                      style="width: 60px; height: 60px; flex: none; border-radius: 16px; border: 2px solid var(--line); background: var(--bg); color: var(--text); font-size: 34px; font-weight: 700; line-height: 1"
                    >
                      −
                    </button>
                    <div style="flex: 1; text-align: center" aria-live="polite">
                      <div style="font-size: calc(17px * var(--s)); color: var(--muted); white-space: nowrap">{v.kgLabel}</div>
                      <div style="line-height: 1.1">
                        <span class={v.kgAnim} style="font-size: 44px; font-weight: 700">
                          {v.kg}
                        </span>
                        <span style="font-size: 22px; color: var(--muted)"> kg</span>
                      </div>
                    </div>
                    <button
                      onClick={v.wPlus.tap}
                      onPointerDown={v.wPlus.down}
                      onPointerUp={v.holdEnd}
                      onPointerLeave={v.holdEnd}
                      onPointerCancel={v.holdEnd}
                      onContextMenu={v.noMenu}
                      aria-label="Aumentar 1 quilo"
                      style="width: 60px; height: 60px; flex: none; border-radius: 16px; border: 2px solid var(--line); background: var(--bg); color: var(--text); font-size: 34px; font-weight: 700; line-height: 1"
                    >
                      +
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
          <div style="padding: 10px 20px 16px; border-top: 1px solid var(--line); background: var(--bg); display: flex; flex-direction: column; gap: 8px">
            {v.manySetsLeft && (
              <>
                <button
                  onClick={v.finishAll}
                  style="height: 52px; border-radius: 14px; border: 2px solid var(--ok); background: var(--card); color: var(--text); font-size: calc(18px * var(--s)); font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; white-space: nowrap"
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--ok)"
                    stroke-width="3"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                    style="flex: none"
                  >
                    <path d="M2 12.5l4 4L14 8.5M8 12.5l4 4L22 6.5" />
                  </svg>
                  Terminei todas as séries
                </button>
              </>
            )}
            <button
              onClick={v.finishSet}
              style="height: 60px; border-radius: 16px; border: none; background: var(--red); color: #fff; font-size: calc(22px * var(--s)); font-weight: 700"
            >
              {v.setBtn}
            </button>
          </div>
        </div>
      </>
    )}
  </>
);

export const TrocarExercicio = ({ v }: { v: V }) => (
  <>
    {v.isSwap && (
      <>
        <div class={v.enter} style="flex: 1; min-height: 0; display: flex; flex-direction: column">
          <div style="padding: 14px 16px 6px">
            <button
              onClick={v.backToEx}
              style="min-height: 48px; padding: 0 14px 0 10px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(18px * var(--s)); font-weight: 700; display: flex; align-items: center; gap: 6px"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M15 5l-7 7 7 7" />
              </svg>
              Voltar
            </button>
          </div>
          <div class="scroll" style="flex: 1; overflow-y: auto; padding: 8px 20px 24px; display: flex; flex-direction: column; gap: 14px">
            <h1 style="margin: 0; font-size: calc(30px * var(--s)); line-height: 1.15">Trocar exercício</h1>
            <p style="margin: 0; font-size: calc(20px * var(--s)); line-height: 1.4">
              Escolha o próximo. <strong>{v.ex.name}</strong> fica para depois.
            </p>
            {v.swapRows.map((r, rI) => (
              <Fragment key={rI}>
                <button
                  class="pi"
                  onClick={r.pick}
                  style={`animation-delay: ${r.delay}ms; display: flex; align-items: center; gap: 14px; padding: 10px; min-height: 96px; border-radius: 18px; border: 2px solid var(--line); background: var(--card); color: var(--text); text-align: left`}
                >
                  <span style="width: 76px; height: 76px; flex: none; border-radius: 12px; background: #fff; border: 1px solid var(--line); overflow: hidden; display: flex; align-items: center; justify-content: center">
                    {r.hasImg && (
                      <>
                        <img src={r.img} onError={v.imgFail} alt="" loading="lazy" decoding="async" style="width: 100%; height: 100%; object-fit: cover" />
                      </>
                    )}
                    {r.noImg && (
                      <>
                        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#777" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                          <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
                        </svg>
                      </>
                    )}
                  </span>
                  <span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px">
                    <span style="font-size: calc(20px * var(--s)); font-weight: 700; line-height: 1.2">{r.name}</span>
                    <span style="font-size: calc(17px * var(--s)); color: var(--muted)">{r.info}</span>
                  </span>
                  <span style="flex: none; padding: 8px 12px; border-radius: 12px; background: var(--red); color: #fff; font-size: calc(17px * var(--s)); font-weight: 700">
                    Fazer
                  </span>
                </button>
              </Fragment>
            ))}
          </div>
        </div>
      </>
    )}
  </>
);

export const Descanso = ({ v }: { v: V }) => (
  <>
    {v.isRest && (
      <>
        <div class={v.enter} style="flex: 1; padding: 32px 20px 16px; display: flex; flex-direction: column; align-items: center; gap: 18px; text-align: center">
          <h1 style="margin: 0; font-size: calc(34px * var(--s))">Descanse um pouco</h1>
          <div style="position: relative; width: 240px; height: 240px; flex: none" role="timer" aria-label={`Faltam ${v.restText} minutos`}>
            <svg width="240" height="240" viewBox="0 0 260 260" aria-hidden="true" style="transform: rotate(-90deg)">
              <circle class="ring-bg" cx="130" cy="130" r="112" fill="none" stroke-width="18" />
              <circle
                class="ring-fg"
                cx="130"
                cy="130"
                r="112"
                fill="none"
                stroke-width="18"
                stroke-linecap="round"
                stroke-dasharray="703.7"
                stroke-dashoffset={v.ringOffset}
              />
            </svg>
            <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center">
              <span style="font-size: 64px; font-weight: 700; line-height: 1">{v.restText}</span>
            </div>
          </div>
          <div style="width: 100%; box-sizing: border-box; background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 10px; display: flex; align-items: center; gap: 14px; text-align: left">
            <span style="width: 88px; height: 88px; flex: none; border-radius: 12px; background: #fff; border: 1px solid var(--line); overflow: hidden; display: flex; align-items: center; justify-content: center">
              {v.nextHasImg && (
                <>
                  <img src={v.nextImg} onError={v.imgFail} alt="" style="width: 100%; height: 100%; object-fit: cover" />
                </>
              )}
              {v.nextNoImg && (
                <>
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#777" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                    <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
                  </svg>
                </>
              )}
            </span>
            <span style="flex: 1; min-width: 0">
              <span style="display: block; font-size: calc(17px * var(--s)); color: var(--muted)">A seguir</span>
              <span style="display: block; font-size: calc(21px * var(--s)); font-weight: 700; line-height: 1.25">{v.nextLabel}</span>
            </span>
          </div>
          <div style="margin-top: auto; width: 100%; display: flex; flex-direction: column; gap: 8px">
            <button
              onClick={v.askEnd}
              style="height: 48px; border: none; background: transparent; color: var(--redtext); font-size: calc(19px * var(--s)); font-weight: 700; text-decoration: underline; text-underline-offset: 4px"
            >
              Terminar o treino agora
            </button>
            <button
              onClick={v.add15}
              style="height: 52px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(20px * var(--s)); font-weight: 700"
            >
              +15 segundos
            </button>
            <button
              onClick={v.endRest}
              style="height: 60px; border-radius: 16px; border: none; background: var(--red); color: #fff; font-size: calc(22px * var(--s)); font-weight: 700"
            >
              Já descansei
            </button>
          </div>
        </div>
      </>
    )}
  </>
);

export const Concluido = ({ v }: { v: V }) => (
  <>
    {v.isDone && (
      <>
        <div class={v.enter} style="flex: 1; min-height: 0; display: flex; flex-direction: column">
          <div
            class="scroll"
            style="position: relative; flex: 1; min-height: 0; overflow-y: auto; padding: 28px 24px 20px; display: flex; flex-direction: column; align-items: center; gap: 20px; text-align: center"
          >
            <div aria-hidden="true" style="position: absolute; left: 0; right: 0; top: 0; height: 330px; overflow: hidden; pointer-events: none; z-index: 2">
              {v.confetti.map((c, cI) => (
                <Fragment key={cI}>
                  <span
                    class="conf"
                    style={`left: ${c.x}%; width: ${c.w}px; height: ${c.h}px; border-radius: ${c.r}; background: ${c.c}; animation-delay: ${c.d}ms; animation-duration: ${c.t}ms`}
                  />
                </Fragment>
              ))}
            </div>
            <div>
              <h1 class="popc" style="margin: 0; font-size: calc(34px * var(--s)); line-height: 1.15">
                {v.doneTitle}
              </h1>
              <p style="margin: 8px 0 0; font-size: calc(20px * var(--s)); line-height: 1.4; color: var(--muted)">{v.doneSub}</p>
            </div>
            <div style="width: 100%; box-sizing: border-box; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 18px 14px; display: flex; flex-direction: column; align-items: center; gap: 12px">
              <h2
                class="bubble"
                style={`animation-delay: ${v.bubbleDelay}ms; position: relative; margin: 0; align-self: stretch; background: var(--tip); color: var(--tiptext); border-radius: 18px; padding: 10px 16px; font-size: calc(20px * var(--s)); font-weight: 700; line-height: 1.3; text-align: left`}
              >
                {v.headline}
                <span
                  aria-hidden="true"
                  style="position: absolute; left: 66px; bottom: -7px; width: 16px; height: 16px; background: var(--tip); transform: rotate(45deg); border-radius: 3px"
                />
              </h2>
              <div style="display: flex; justify-content: center; gap: 8px">
                <div style="display: flex; flex-direction: column; align-items: center">
                  <svg class="hop" width="136" height="250" viewBox="0 0 100 184" role="img" aria-label={v.bodyAria}>
                    <path class="hair" d={v.bd.hairBehind} />
                    <g class="sil">
                      <circle cx="50" cy="15" r="10" />
                      <rect x="45" y="23" width="10" height="9" rx="3" />
                      <path d={v.bd.torso} />
                      <path d={v.bd.hip} />
                      <ellipse cx={v.bd.armL} cy="52" rx={v.bd.armR} ry="13" />
                      <ellipse cx={v.bd.arm2L} cy="52" rx={v.bd.armR} ry="13" />
                      <ellipse cx={v.bd.foreL} cy="75" rx={v.bd.foreR} ry="12" />
                      <ellipse cx={v.bd.fore2L} cy="75" rx={v.bd.foreR} ry="12" />
                      <circle cx={v.bd.handL} cy="91" r={v.bd.handR} />
                      <circle cx={v.bd.hand2L} cy="91" r={v.bd.handR} />
                      <ellipse cx="43" cy="116" rx={v.bd.thighR} ry="20" />
                      <ellipse cx="57" cy="116" rx={v.bd.thighR} ry="20" />
                      <circle cx="43" cy="137" r="5.5" />
                      <circle cx="57" cy="137" r="5.5" />
                      <ellipse cx="43" cy="158" rx={v.bd.calfR} ry="16" />
                      <ellipse cx="57" cy="158" rx={v.bd.calfR} ry="16" />
                      <ellipse cx="41" cy="177" rx="6" ry="3.5" />
                      <ellipse cx="59" cy="177" rx="6" ry="3.5" />
                    </g>
                    <path class="hair" d="M40.5 13.5 Q40 4.5 50 4.5 Q60 4.5 59.5 13.5 Q57 8.5 52 9.8 Q47 7.6 44 10.2 Q42 11.5 40.5 13.5 Z" />
                    <g style={`display: ${v.face.calm}`}>
                      <circle class="eye" cx="46" cy="15.2" r="1.4" />
                      <circle class="eye" cx="54" cy="15.2" r="1.4" />
                      <path class="mouth" d="M46.6 19.2 Q50 22 53.4 19.2" />
                    </g>
                    <g style={`display: ${v.face.happy}`}>
                      <path class="eyel" d="M44.6 15.8 Q46 13.8 47.4 15.8" />
                      <path class="eyel" d="M52.6 15.8 Q54 13.8 55.4 15.8" />
                      <path class="mouthf" d="M45.6 18.6 Q50 25 54.4 18.6 Z" />
                    </g>
                    <circle class="cheek" cx="43.6" cy="18.8" r="2" />
                    <circle class="cheek" cx="56.4" cy="18.8" r="2" />
                    <path
                      class="sweat drip"
                      style={`display: ${v.face.happy}; animation-delay: ${v.face.sweatDelay}ms`}
                      d="M64 3.2 Q67.8 9.6 64 11.8 Q60.2 9.6 64 3.2 Z"
                    />
                    <circle cx={v.bd.ombL} cy="36" r={v.bd.ombR} class={`mus ${v.mk.ombro}`} style={`fill: ${v.mc.ombro}; animation-delay: ${v.md.ombro}ms`} />
                    <circle cx={v.bd.omb2L} cy="36" r={v.bd.ombR} class={`mus ${v.mk.ombro}`} style={`fill: ${v.mc.ombro}; animation-delay: ${v.md.ombro}ms`} />
                    <path d={v.bd.peitoL} class={`mus ${v.mk.peito}`} style={`fill: ${v.mc.peito}; animation-delay: ${v.md.peito}ms`} />
                    <path d={v.bd.peito2L} class={`mus ${v.mk.peito}`} style={`fill: ${v.mc.peito}; animation-delay: ${v.md.peito}ms`} />
                    <ellipse
                      cx={v.bd.armL}
                      cy="50"
                      rx={v.bd.bicR}
                      ry="9"
                      class={`mus ${v.mk.biceps}`}
                      style={`fill: ${v.mc.biceps}; animation-delay: ${v.md.biceps}ms`}
                    />
                    <ellipse
                      cx={v.bd.arm2L}
                      cy="50"
                      rx={v.bd.bicR}
                      ry="9"
                      class={`mus ${v.mk.biceps}`}
                      style={`fill: ${v.mc.biceps}; animation-delay: ${v.md.biceps}ms`}
                    />
                    <rect
                      x={v.bd.abdX}
                      y="50"
                      width={v.bd.abdW}
                      height="27"
                      rx="5"
                      class={`mus ${v.mk.abd}`}
                      style={`fill: ${v.mc.abd}; animation-delay: ${v.md.abd}ms`}
                    />
                    <ellipse cx="43" cy="114" rx={v.bd.quadR} ry="17" class={`mus ${v.mk.quad}`} style={`fill: ${v.mc.quad}; animation-delay: ${v.md.quad}ms`} />
                    <ellipse cx="57" cy="114" rx={v.bd.quadR} ry="17" class={`mus ${v.mk.quad}`} style={`fill: ${v.mc.quad}; animation-delay: ${v.md.quad}ms`} />
                  </svg>
                  <span style="font-size: calc(17px * var(--s)); color: var(--muted); font-weight: 700">Frente</span>
                </div>
                <div style="display: flex; flex-direction: column; align-items: center">
                  <svg class="hop" style="animation-delay: 90ms" width="136" height="250" viewBox="0 0 100 184" aria-hidden="true">
                    <g class="sil">
                      <circle cx="50" cy="15" r="10" />
                      <rect x="45" y="23" width="10" height="9" rx="3" />
                      <path d={v.bd.torso} />
                      <path d={v.bd.hip} />
                      <ellipse cx={v.bd.armL} cy="52" rx={v.bd.armR} ry="13" />
                      <ellipse cx={v.bd.arm2L} cy="52" rx={v.bd.armR} ry="13" />
                      <ellipse cx={v.bd.foreL} cy="75" rx={v.bd.foreR} ry="12" />
                      <ellipse cx={v.bd.fore2L} cy="75" rx={v.bd.foreR} ry="12" />
                      <circle cx={v.bd.handL} cy="91" r={v.bd.handR} />
                      <circle cx={v.bd.hand2L} cy="91" r={v.bd.handR} />
                      <ellipse cx="43" cy="116" rx={v.bd.thighR} ry="20" />
                      <ellipse cx="57" cy="116" rx={v.bd.thighR} ry="20" />
                      <circle cx="43" cy="137" r="5.5" />
                      <circle cx="57" cy="137" r="5.5" />
                      <ellipse cx="43" cy="158" rx={v.bd.calfR} ry="16" />
                      <ellipse cx="57" cy="158" rx={v.bd.calfR} ry="16" />
                      <ellipse cx="41" cy="177" rx="6" ry="3.5" />
                      <ellipse cx="59" cy="177" rx="6" ry="3.5" />
                    </g>
                    <path class="hair" d={v.bd.hairCostas} />
                    <path d={v.bd.trap} class={`mus ${v.mk.costas}`} style={`fill: ${v.mc.costas}; animation-delay: ${v.md.costas}ms`} />
                    <path d={v.bd.latL} class={`mus ${v.mk.costas}`} style={`fill: ${v.mc.costas}; animation-delay: ${v.md.costas}ms`} />
                    <path d={v.bd.lat2L} class={`mus ${v.mk.costas}`} style={`fill: ${v.mc.costas}; animation-delay: ${v.md.costas}ms`} />
                    <circle cx={v.bd.ombL} cy="36" r={v.bd.ombR} class={`mus ${v.mk.ombro}`} style={`fill: ${v.mc.ombro}; animation-delay: ${v.md.ombro}ms`} />
                    <circle cx={v.bd.omb2L} cy="36" r={v.bd.ombR} class={`mus ${v.mk.ombro}`} style={`fill: ${v.mc.ombro}; animation-delay: ${v.md.ombro}ms`} />
                    <ellipse
                      cx={v.bd.armL}
                      cy="53"
                      rx={v.bd.bicR}
                      ry="10"
                      class={`mus ${v.mk.triceps}`}
                      style={`fill: ${v.mc.triceps}; animation-delay: ${v.md.triceps}ms`}
                    />
                    <ellipse
                      cx={v.bd.arm2L}
                      cy="53"
                      rx={v.bd.bicR}
                      ry="10"
                      class={`mus ${v.mk.triceps}`}
                      style={`fill: ${v.mc.triceps}; animation-delay: ${v.md.triceps}ms`}
                    />
                    <ellipse
                      cx="44"
                      cy="88"
                      rx={v.bd.glutR}
                      ry={v.bd.glutH}
                      class={`mus ${v.mk.gluteo}`}
                      style={`fill: ${v.mc.gluteo}; animation-delay: ${v.md.gluteo}ms`}
                    />
                    <ellipse
                      cx="56"
                      cy="88"
                      rx={v.bd.glutR}
                      ry={v.bd.glutH}
                      class={`mus ${v.mk.gluteo}`}
                      style={`fill: ${v.mc.gluteo}; animation-delay: ${v.md.gluteo}ms`}
                    />
                    <ellipse cx="43" cy="116" rx="6.5" ry="15" class={`mus ${v.mk.post}`} style={`fill: ${v.mc.post}; animation-delay: ${v.md.post}ms`} />
                    <ellipse cx="57" cy="116" rx="6.5" ry="15" class={`mus ${v.mk.post}`} style={`fill: ${v.mc.post}; animation-delay: ${v.md.post}ms`} />
                    <ellipse cx="43" cy="157" rx="5" ry="11" class={`mus ${v.mk.pant}`} style={`fill: ${v.mc.pant}; animation-delay: ${v.md.pant}ms`} />
                    <ellipse cx="57" cy="157" rx="5" ry="11" class={`mus ${v.mk.pant}`} style={`fill: ${v.mc.pant}; animation-delay: ${v.md.pant}ms`} />
                  </svg>
                  <span style="font-size: calc(17px * var(--s)); color: var(--muted); font-weight: 700">Costas</span>
                </div>
              </div>
              <div
                style="display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px; font-size: calc(17px * var(--s)); color: var(--muted)"
                aria-hidden="true"
              >
                <span>Pouco</span>
                <span style="width: 24px; height: 14px; border-radius: 4px; background: #F4B4A9" />
                <span style="width: 24px; height: 14px; border-radius: 4px; background: #E66B58" />
                <span style="width: 24px; height: 14px; border-radius: 4px; background: #C8221F" />
                <span style="width: 24px; height: 14px; border-radius: 4px; background: #8C1410" />
                <span>Muito 🔥</span>
              </div>
              <div style="width: 100%; display: flex; flex-direction: column; gap: 4px">
                {v.worked.map((w, wI) => (
                  <Fragment key={wI}>
                    <div
                      class="pi"
                      style={`animation-delay: ${w.delay}ms; display: flex; align-items: center; gap: 12px; padding: 6px 12px; border-radius: 12px; background: var(--bg); font-size: calc(19px * var(--s)); text-align: left`}
                    >
                      <span style={`width: 20px; height: 20px; flex: none; border-radius: 6px; background: ${w.color}`} />
                      <span style="flex: 1; font-weight: 700">{w.label}</span>
                      <span style="color: var(--muted)">{w.sets}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
            <div style="width: 100%; display: flex; flex-direction: column; gap: 12px">
              <div style="font-size: calc(21px * var(--s)); font-weight: 700">Como foi o treino?</div>
              <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">
                {v.feels.map((f, fI) => (
                  <Fragment key={fI}>
                    <button
                      onClick={f.pick}
                      aria-pressed={f.on}
                      style={`height: 52px; border-radius: 14px; border: 2px solid ${f.border}; background: ${f.bg}; color: ${f.fg}; font-size: calc(20px * var(--s)); font-weight: 700`}
                    >
                      {f.label}
                    </button>
                  </Fragment>
                ))}
              </div>
              {v.hasFeel && (
                <>
                  <div class="pi" style="font-size: calc(18px * var(--s)); color: var(--muted)">
                    Obrigado! Seu professor vai ver isso.
                  </div>
                </>
              )}
            </div>
          </div>
          <div style="padding: 10px 20px 16px; border-top: 1px solid var(--line); background: var(--bg)">
            <button
              onClick={v.goHome}
              style="width: 100%; height: 60px; border-radius: 16px; border: none; background: var(--red); color: #fff; font-size: calc(22px * var(--s)); font-weight: 700"
            >
              Voltar ao início
            </button>
          </div>
        </div>
      </>
    )}
  </>
);

export const MeusTreinos = ({ v }: { v: V }) => (
  <>
    {v.isPlans && (
      <>
        <div class={`${v.enter} scroll`} style="flex: 1; overflow-y: auto; padding: 28px 20px 24px; display: flex; flex-direction: column; gap: 18px">
          <h1 style="margin: 0; font-size: calc(32px * var(--s))">Meus treinos</h1>
          {v.noPlan && (
            <>
              <div style="background: var(--card); border: 1px solid var(--line); border-radius: 22px; padding: 22px; display: flex; flex-direction: column; gap: 18px">
                <div style="display: flex; align-items: center; gap: 16px">
                  <svg width="76" height="92" viewBox="0 0 76 92" aria-hidden="true" style="flex: none">
                    <path class="hair" d={v.bd.miniHair} />
                    <path class="msil" d="M18 92 Q18 52 38 50 Q58 52 58 92 Z" />
                    <ellipse class="msil" cx="19" cy="72" rx="5" ry="13" transform="rotate(10 19 72)" />
                    <g class="wave">
                      <ellipse class="msil" cx="58.5" cy="46" rx="5" ry="13" transform="rotate(26 58.5 46)" />
                      <circle class="msil" cx="64.5" cy="32.5" r="5.5" />
                    </g>
                    <circle class="msil" cx="38" cy="25" r="16" />
                    <path class="hair" d="M22.5 22 Q22 8.5 38 9 Q54 8.5 53.5 22 Q50 14.5 43 16 Q36 13 30.5 16.5 Q26 18 22.5 22 Z" />
                    <circle class="eye" cx="32.5" cy="26" r="2" />
                    <circle class="eye" cx="43.5" cy="26" r="2" />
                    <circle class="cheek" cx="28.5" cy="31" r="2.8" />
                    <circle class="cheek" cx="47.5" cy="31" r="2.8" />
                    <path class="mouth" style="display: inline" d="M33.5 32 Q38 36.5 42.5 32" />
                    <circle class="mouthf" style="display: none" cx="38" cy="33.5" r="2.4" />
                    <path class="sweat" style="display: inline" d="M57 12 Q60.2 17.4 57 19.2 Q53.8 17.4 57 12 Z" />
                  </svg>
                  <h2 style="margin: 0; font-size: calc(26px * var(--s)); line-height: 1.2">Seu treino está quase pronto</h2>
                </div>
                <p style="margin: 0; font-size: calc(20px * var(--s)); line-height: 1.4; color: var(--muted)">
                  O professor vai montar um treino só para você. Quando ficar pronto, ele aparece aqui.
                </p>
                <a
                  href={v.wa.treino} target="_blank" rel="noopener noreferrer"
                  style="min-height: 60px; border-radius: 16px; background: var(--ok); color: #fff; display: flex; align-items: center; justify-content: center; gap: 10px; font-size: calc(20px * var(--s)); font-weight: 700; text-decoration: none"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" />
                  </svg>
                  Falar com o professor
                </a>
              </div>
            </>
          )}
          {v.hasPlan && (
            <>
              <div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px" role="tablist">
                {v.tabs.map((tb, tbI) => (
                  <Fragment key={tbI}>
                    <button
                      role="tab"
                      aria-selected={tb.on}
                      onClick={tb.pick}
                      style={`height: 56px; border-radius: 14px; border: 2px solid ${tb.border}; background: ${tb.bg}; color: ${tb.fg}; font-size: 26px; font-weight: 700`}
                    >
                      {tb.letter}
                    </button>
                  </Fragment>
                ))}
              </div>
              <div>
                <div style="font-size: calc(26px * var(--s)); font-weight: 700">{v.tabDay.title}</div>
                <div style="font-size: calc(19px * var(--s)); color: var(--muted); margin-top: 4px">{v.tabDay.sub}</div>
                {v.tabIsNext && (
                  <>
                    <div style="display: inline-block; margin-top: 10px; padding: 6px 12px; border-radius: 10px; background: var(--redsoft); color: var(--redtext); font-size: calc(17px * var(--s)); font-weight: 700">
                      É o seu próximo treino
                    </div>
                  </>
                )}
              </div>
              <div style="display: flex; flex-direction: column; gap: 10px">
                {v.rows.map((r, rI) => (
                  <Fragment key={rI}>
                    <button
                      class={v.rowsAnim}
                      onClick={r.open}
                      style={`animation-delay: ${r.delay}ms; display: flex; align-items: center; gap: 14px; padding: 10px; border-radius: 18px; border: 1px solid var(--line); background: var(--card); color: var(--text); text-align: left`}
                    >
                      <span style="width: 76px; height: 76px; flex: none; border-radius: 12px; background: #fff; border: 1px solid var(--line); overflow: hidden; display: flex; align-items: center; justify-content: center">
                        {r.hasImg && (
                          <>
                            <img src={r.img} onError={v.imgFail} alt="" loading="lazy" decoding="async" style="width: 100%; height: 100%; object-fit: cover" />
                          </>
                        )}
                        {r.noImg && (
                          <>
                            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#777" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                              <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
                            </svg>
                          </>
                        )}
                      </span>
                      <span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px">
                        <span style="font-size: calc(20px * var(--s)); font-weight: 700; line-height: 1.2">{r.name}</span>
                        <span style="font-size: calc(17px * var(--s)); color: var(--muted)">{r.info}</span>
                      </span>
                      <svg
                        class="chev"
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke-width="2.4"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        style="flex: none"
                      >
                        <path d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </Fragment>
                ))}
              </div>
              <button
                onClick={v.startTab}
                style="position: sticky; bottom: -14px; box-shadow: 0 0 0 10px var(--bg); height: 60px; flex: none; border-radius: 16px; border: none; background: var(--red); color: #fff; font-size: calc(22px * var(--s)); font-weight: 700"
              >
                {v.tabStartLabel}
              </button>
            </>
          )}
        </div>
      </>
    )}
  </>
);

export const DetalheDoExercicio = ({ v }: { v: V }) => (
  <>
    {v.isDetail && (
      <>
        <div class={`${v.enter} scroll`} style="flex: 1; overflow-y: auto; padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 16px">
          <button
            onClick={v.goPlans}
            style="align-self: flex-start; min-height: 48px; padding: 0 14px 0 10px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(18px * var(--s)); font-weight: 700; display: flex; align-items: center; gap: 6px"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.6"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
            Voltar
          </button>
          <div style="background: #fff; border-radius: 20px; border: 1px solid var(--line); height: 240px; flex: none; display: flex; align-items: center; justify-content: center; overflow: hidden">
            {v.dx.hasImg && (
              <>
                <img src={v.dx.img} onError={v.imgFail} alt={`Animação mostrando como fazer ${v.dx.name}`} style="width: 100%; height: 100%; object-fit: contain" />
              </>
            )}
            {v.dx.noImg && (
              <>
                <span style="font-size: 18px; color: #555">Animação do exercício</span>
              </>
            )}
          </div>
          <h1 style="margin: 0; font-size: calc(30px * var(--s)); line-height: 1.15">{v.dx.name}</h1>
          <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">
            <div style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px; text-align: center">
              <div style="font-size: calc(16px * var(--s)); color: var(--muted)">Séries</div>
              <div style="font-size: calc(26px * var(--s)); font-weight: 700">{v.dx.sets}</div>
            </div>
            <div style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px; text-align: center">
              <div style="font-size: calc(16px * var(--s)); color: var(--muted)">{v.dx.repsLabel}</div>
              <div style="font-size: calc(26px * var(--s)); font-weight: 700">{v.dx.repsShort}</div>
            </div>
            <div style="background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px; text-align: center">
              <div style="font-size: calc(16px * var(--s)); color: var(--muted)">Descanso</div>
              <div style="font-size: calc(26px * var(--s)); font-weight: 700">{v.dx.restShort}</div>
            </div>
          </div>
          {v.dx.hasTip && (
            <>
              <div style="background: var(--tip); color: var(--tiptext); border-radius: 16px; padding: 12px 16px; display: flex; gap: 10px; align-items: flex-start">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                  style="flex: none; margin-top: 2px"
                >
                  <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
                </svg>
                <span style="font-size: calc(20px * var(--s)); line-height: 1.35">
                  <span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap">Dica do professor: </span>
                  {v.dx.tip}
                </span>
              </div>
            </>
          )}
          {v.dx.hasHist && (
            <>
              <div style="background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
                <div style="font-size: calc(21px * var(--s)); font-weight: 700">Seus pesos, em kg</div>
                {v.dx.hasGain && (
                  <>
                    <div style="font-size: calc(19px * var(--s)); color: var(--ok); font-weight: 700">
                      Você subiu {v.dx.gain} kg desde {v.dx.firstDate}
                    </div>
                  </>
                )}
                <svg viewBox="0 0 312 152" role="img" aria-label={v.dx.chart.aria} style="display: block; width: 100%; ">
                  <polyline points={v.dx.chart.pts} fill="none" style="stroke: var(--red)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                  {v.dx.chart.dots.map((p, pI) => (
                    <Fragment key={pI}>
                      <g>
                        <circle cx={p.x} cy={p.y} r="7" style="fill: var(--red); stroke: var(--card)" stroke-width="2" />
                        <text x={p.x} y={p.ty} text-anchor="middle" style="fill: var(--text); font-weight: 700; font-size: calc(21px * var(--s))">
                          {p.k}
                        </text>
                        <text x={p.x} y="146" text-anchor="middle" style="fill: var(--muted); font-size: calc(17px * var(--s))">
                          {p.d}
                        </text>
                      </g>
                    </Fragment>
                  ))}
                </svg>
              </div>
            </>
          )}
        </div>
      </>
    )}
  </>
);

export const Frequencia = ({ v }: { v: V }) => (
  <>
    {v.isCal && (
      <>
        <div class={`${v.enter} scroll`} style="flex: 1; overflow-y: auto; padding: 28px 20px 24px; display: flex; flex-direction: column; gap: 18px">
          <h1 style="margin: 0; font-size: calc(32px * var(--s))">Frequência</h1>
          <div style="background: var(--card); border: 1px solid var(--line); border-radius: 22px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
            <div style="display: flex; align-items: center; justify-content: space-between">
              <button
                onClick={v.prevMonth}
                disabled={v.noPrev}
                aria-label="Mês anterior"
                style={`opacity: ${v.prevOp}; width: 52px; height: 52px; border-radius: 14px; border: 2px solid var(--line); background: var(--bg); color: var(--text); display: flex; align-items: center; justify-content: center`}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <div aria-live="polite" style="text-align: center">
                <div style="font-size: calc(21px * var(--s)); font-weight: 700; white-space: nowrap">{v.monthTitle}</div>
                <div style="font-size: calc(17px * var(--s)); color: var(--muted)">{v.monthSub}</div>
              </div>
              <button
                onClick={v.nextMonth}
                disabled={v.noNext}
                aria-label="Próximo mês"
                style={`opacity: ${v.nextOp}; width: 52px; height: 52px; border-radius: 14px; border: 2px solid var(--line); background: var(--bg); color: var(--text); display: flex; align-items: center; justify-content: center`}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
            <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; text-align: center; font-size: 15px; font-weight: 700; color: var(--muted)">
              <span>D</span>
              <span>S</span>
              <span>T</span>
              <span>Q</span>
              <span>Q</span>
              <span>S</span>
              <span>S</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px">
              {v.cells.map((c, cI) => (
                <Fragment key={cI}>
                  <div
                    style={`height: 44px; border-radius: 22px; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 700; box-sizing: border-box; ${c.style}`}
                  >
                    {c.label}
                  </div>
                </Fragment>
              ))}
            </div>
            <div style="display: flex; gap: 18px; flex-wrap: wrap; font-size: calc(17px * var(--s)); color: var(--muted); padding-top: 4px">
              <span style="display: flex; align-items: center; gap: 8px">
                <span style="width: 20px; height: 20px; border-radius: 10px; background: var(--red)" />
                Dia que você treinou
              </span>
              <span style="display: flex; align-items: center; gap: 8px">
                <span style="width: 20px; height: 20px; border-radius: 10px; border: 3px solid var(--text); box-sizing: border-box" />
                Hoje
              </span>
            </div>
          </div>
        </div>
      </>
    )}
  </>
);

export const Ajustes = ({ v }: { v: V }) => (
  <>
    {v.isSet && (
      <>
        <div class={`${v.enter} scroll`} style="flex: 1; overflow-y: auto; padding: 14px 20px 24px; display: flex; flex-direction: column; gap: 22px">
          <button
            onClick={v.goHome}
            style="align-self: flex-start; min-height: 48px; padding: 0 14px 0 8px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(18px * var(--s)); font-weight: 700; display: flex; align-items: center; gap: 4px"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.6"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
            Voltar
          </button>
          <h1 style="margin: 0; font-size: calc(32px * var(--s)); line-height: 1.15">Ajustes</h1>
          {v.saved && (
            <>
              <div
                role="status"
                class="pi"
                style="min-height: 52px; padding: 0 16px; border-radius: 14px; background: var(--ok); color: #fff; font-size: calc(19px * var(--s)); font-weight: 700; display: flex; align-items: center; gap: 10px"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                Senha nova salva
              </div>
            </>
          )}
          <div style="display: flex; flex-direction: column; gap: 10px">
            <h2 id="sf-lt" style="margin: 0; font-size: calc(21px * var(--s))">
              Tamanho da letra
            </h2>
            <div role="group" aria-labelledby="sf-lt" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px">
              {v.sizes.map((o, oI) => (
                <Fragment key={oI}>
                  <button
                    onClick={o.pick}
                    aria-pressed={o.on}
                    style={`min-height: 72px; border-radius: 16px; border: 3px solid ${o.border}; background: ${o.bg}; color: ${o.fg}; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 10px; font-size: ${o.px}px`}
                  >
                    <span aria-hidden="true">Aa</span>
                    {o.label}
                  </button>
                </Fragment>
              ))}
            </div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 10px">
            <h2 id="sf-co" style="margin: 0; font-size: calc(21px * var(--s))">
              Cores da tela
            </h2>
            <div role="group" aria-labelledby="sf-co" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px">
              {v.themes.map((o, oI) => (
                <Fragment key={oI}>
                  <button
                    onClick={o.pick}
                    aria-pressed={o.on}
                    style={`min-height: 72px; border-radius: 16px; border: 3px solid ${o.border}; background: ${o.bg}; color: ${o.fg}; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 12px; font-size: calc(20px * var(--s)); grid-column: ${o.col}`}
                  >
                    <span
                      aria-hidden="true"
                      style={`width: 30px; height: 30px; flex: none; box-sizing: border-box; border-radius: 15px; border: 2px solid var(--muted); background: ${o.sw}`}
                    />
                    {o.label}
                  </button>
                </Fragment>
              ))}
            </div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 10px">
            <div>
              <h2 id="sf-bo" style="margin: 0; font-size: calc(21px * var(--s))">
                Corpo do desenho
              </h2>
              <div style="margin-top: 2px; font-size: calc(18px * var(--s)); color: var(--muted)">O boneco do fim do treino</div>
            </div>
            <div role="group" aria-labelledby="sf-bo" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px">
              {v.bodies.map((o, oI) => (
                <Fragment key={oI}>
                  <button
                    onClick={o.pick}
                    aria-pressed={o.on}
                    style={`min-height: 60px; border-radius: 16px; border: 3px solid ${o.border}; background: ${o.bg}; color: ${o.fg}; font-size: calc(20px * var(--s)); font-weight: 700`}
                  >
                    {o.label}
                  </button>
                </Fragment>
              ))}
            </div>
          </div>
          <button
            onClick={v.goPw}
            style="min-height: 60px; padding: 10px 16px 10px 20px; border-radius: 16px; border: 1px solid var(--line); background: var(--card); color: var(--text); font-size: calc(20px * var(--s)); font-weight: 700; display: flex; align-items: center; justify-content: space-between; text-align: left"
          >
            Mudar minha senha
            <svg
              class="chev"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              style="flex: none"
            >
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <button
            onClick={v.logout}
            style="min-height: 52px; background: none; border: none; color: var(--redtext); font-size: calc(19px * var(--s)); font-weight: 700; text-decoration: underline"
          >
            {v.logoutLabel}
          </button>
        </div>
      </>
    )}
  </>
);

export const MinhaSenha = ({ v }: { v: V }) => (
  <>
    {v.isPw && (
      <>
        <form
          onSubmit={v.savePw}
          class={`${v.enter} scroll`}
          style="flex: 1; overflow-y: auto; padding: 14px 20px 24px; display: flex; flex-direction: column; gap: 22px"
        >
          {v.notFirst && (
            <>
              <button
                type="button"
                onClick={v.pwBack}
                style="align-self: flex-start; min-height: 48px; padding: 0 14px 0 8px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(18px * var(--s)); font-weight: 700; display: flex; align-items: center; gap: 4px"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M15 5l-7 7 7 7" />
                </svg>
                Voltar
              </button>
            </>
          )}
          <div style={`display: flex; flex-direction: column; gap: 8px; padding-top: ${v.pwTop}px`}>
            <h1 style="margin: 0; font-size: calc(32px * var(--s)); line-height: 1.15">{v.pwTitle}</h1>
            <p style="margin: 0; font-size: calc(20px * var(--s)); line-height: 1.4; color: var(--muted)">{v.pwSub}</p>
          </div>
          {v.notFirst && (
            <>
              <div style="display: flex; flex-direction: column; gap: 8px">
                <label for="sf-cp" style="font-size: calc(20px * var(--s)); font-weight: 700">
                  Senha atual
                </label>
                <div style="display: flex; gap: 10px">
                  <input
                    id="sf-cp"
                    value={v.cp}
                    onInput={v.setCp}
                    type={v.passType}
                    autocomplete="current-password"
                    style={`flex: 1; min-width: 0; height: 60px; box-sizing: border-box; border-radius: 14px; border: 2px solid ${v.cpBorder}; background: var(--card); color: var(--text); padding: 0 18px; font-size: calc(24px * var(--s)); font-weight: 700`}
                  />
                  <button
                    type="button"
                    onClick={v.togglePass}
                    aria-pressed={v.showPass}
                    style="height: 60px; min-width: 96px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(18px * var(--s)); font-weight: 700"
                  >
                    {v.passLabel}
                  </button>
                </div>
                {v.cpErr && (
                  <>
                    <div role="alert" style="font-size: calc(18px * var(--s)); font-weight: 700; color: var(--redtext)">
                      {v.cpMsg}
                    </div>
                  </>
                )}
                <a
                  href={v.wa.senha} target="_blank" rel="noopener noreferrer"
                  style="align-self: flex-start; min-height: 48px; display: flex; align-items: center; font-size: calc(18px * var(--s)); color: var(--redtext); font-weight: 700"
                >
                  Não lembro: chamar a recepção
                </a>
              </div>
            </>
          )}
          <div style="display: flex; flex-direction: column; gap: 8px">
            <label for="sf-np" style="font-size: calc(20px * var(--s)); font-weight: 700">
              Senha nova
            </label>
            <input
              id="sf-np"
              value={v.pw}
              onInput={v.setPw}
              type="text"
              autocomplete="new-password"
              autocapitalize="none"
              spellcheck={false}
              aria-describedby="sf-nh"
              style={`height: 60px; box-sizing: border-box; border-radius: 14px; border: 2px solid ${v.pwBorder}; background: var(--card); color: var(--text); padding: 0 18px; font-size: calc(24px * var(--s)); font-weight: 700`}
            />
            <div
              id="sf-nh"
              role="status"
              style={`min-height: 28px; font-size: calc(18px * var(--s)); font-weight: 700; color: ${v.pwColor}; display: flex; align-items: center; gap: 8px`}
            >
              {v.pwOk && (
                <>
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </>
              )}
              {v.pwHint}
            </div>
          </div>
          <button
            type="submit"
            style="height: 60px; flex: none; border-radius: 16px; border: none; background: var(--red); color: #fff; font-size: calc(22px * var(--s)); font-weight: 700"
          >
            Salvar senha
          </button>
          {v.isFirst && (
            <>
              <button
                type="button"
                onClick={v.skipPw}
                style="min-height: 52px; background: none; border: none; color: var(--text); font-size: calc(19px * var(--s)); text-decoration: underline"
              >
                Agora não
              </button>
            </>
          )}
        </form>
      </>
    )}
  </>
);

export const MenuInferior = ({ v }: { v: V }) => (
  <>
    {v.showNav && (
      <>
        <nav
          aria-label="Menu principal"
          style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 1px solid var(--line); background: var(--card); padding: 6px 8px 14px"
        >
          <button
            onClick={v.goHome}
            aria-current={v.nav.homeCur}
            style={`height: 64px; border: none; background: none; color: ${v.nav.homeFg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 17px; font-weight: 700`}
          >
            <span style={`width: 64px; height: 36px; border-radius: 18px; background: ${v.nav.homeBg}; display: flex; align-items: center; justify-content: center`}>
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
              </svg>
            </span>
            Hoje
          </button>
          <button
            onClick={v.goPlans}
            aria-current={v.nav.plansCur}
            style={`height: 64px; border: none; background: none; color: ${v.nav.plansFg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 17px; font-weight: 700`}
          >
            <span style={`width: 64px; height: 36px; border-radius: 18px; background: ${v.nav.plansBg}; display: flex; align-items: center; justify-content: center`}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
              </svg>
            </span>
            Meus treinos
          </button>
          <button
            onClick={v.goCal}
            aria-current={v.nav.calCur}
            style={`height: 64px; border: none; background: none; color: ${v.nav.calFg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 17px; font-weight: 700`}
          >
            <span style={`width: 64px; height: 36px; border-radius: 18px; background: ${v.nav.calBg}; display: flex; align-items: center; justify-content: center`}>
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
                <path d="M3.5 10h17M8 3v4M16 3v4" />
              </svg>
            </span>
            Frequência
          </button>
        </nav>
      </>
    )}
  </>
);

export const TerminarAgora = ({ v }: { v: V }) => (
  <>
    {v.confirmEnd && (
      <>
        <div
          class={v.sheetCls}
          onClick={v.cancelEnd}
          style="position: absolute; inset: 0; z-index: 5; background: rgba(0, 0, 0, 0.5); display: flex; align-items: flex-end"
        >
          <div
            onClick={v.stop}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sf-end-t"
            class="e-up"
            style="width: 100%; box-sizing: border-box; background: var(--card); color: var(--text); border-radius: 24px 24px 0 0; padding: 28px 24px 28px; display: flex; flex-direction: column; gap: 14px"
          >
            <div style="display: flex; align-items: center; gap: 14px">
              <svg width="76" height="92" viewBox="0 0 76 92" aria-hidden="true" style="flex: none">
                <path class="hair" d={v.bd.miniHair} />
                <path class="msil" d="M18 92 Q18 52 38 50 Q58 52 58 92 Z" />
                <ellipse class="msil" cx="19" cy="72" rx="5" ry="13" transform="rotate(10 19 72)" />
                <g class="wave">
                  <ellipse class="msil" cx="58.5" cy="46" rx="5" ry="13" transform="rotate(26 58.5 46)" />
                  <circle class="msil" cx="64.5" cy="32.5" r="5.5" />
                </g>
                <circle class="msil" cx="38" cy="25" r="16" />
                <path class="hair" d="M22.5 22 Q22 8.5 38 9 Q54 8.5 53.5 22 Q50 14.5 43 16 Q36 13 30.5 16.5 Q26 18 22.5 22 Z" />
                <circle class="eye" cx="32.5" cy="26" r="2" />
                <circle class="eye" cx="43.5" cy="26" r="2" />
                <circle class="cheek" cx="28.5" cy="31" r="2.8" />
                <circle class="cheek" cx="47.5" cy="31" r="2.8" />
                <path class="mouth" style={`display: ${v.endFace.smile}`} d="M33.5 32 Q38 36.5 42.5 32" />
                <circle class="mouthf" style={`display: ${v.endFace.oh}`} cx="38" cy="33.5" r="2.4" />
                <path class="sweat" style={`display: ${v.endFace.smile}`} d="M57 12 Q60.2 17.4 57 19.2 Q53.8 17.4 57 12 Z" />
              </svg>
              <h2 id="sf-end-t" style="margin: 0; font-size: calc(28px * var(--s)); line-height: 1.2">
                Terminar o treino por hoje?
              </h2>
            </div>
            <div role="img" aria-label={v.exDotsAria} style="display: flex; flex-wrap: wrap; gap: 8px">
              {v.exDots.map((x, xI) => (
                <Fragment key={xI}>
                  <span
                    class="pi"
                    style={`animation-delay: ${x.delay}ms; width: 34px; height: 34px; box-sizing: border-box; border-radius: 17px; border: 3px solid ${x.border}; background: ${x.bg}; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 18px; font-weight: 700`}
                  >
                    {x.mark}
                  </span>
                </Fragment>
              ))}
            </div>
            <p style="margin: 0 0 6px; font-size: calc(20px * var(--s)); line-height: 1.4; color: var(--muted)">{v.endText}</p>
            <button
              onClick={v.endNow}
              style="height: 60px; border-radius: 16px; border: none; background: var(--red); color: #fff; font-size: calc(22px * var(--s)); font-weight: 700"
            >
              Sim, terminar o treino
            </button>
            <button
              onClick={v.cancelEnd}
              style="height: 52px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); font-size: calc(20px * var(--s)); font-weight: 700"
            >
              Continuar treinando
            </button>
          </div>
        </div>
      </>
    )}
  </>
);
