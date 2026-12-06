const HELP = {
  ios: 'No iPhone/iPad: toque em Compartilhar (o quadrado com a seta) e depois em "Adicionar à Tela de Início".',
  safari: 'No Safari do Mac: menu Arquivo → "Adicionar ao Dock".',
  firefox: 'O Firefox no computador não instala apps. Abra no Chrome ou no Edge, ou no Firefox do Android pelo menu ⋮ → "Instalar".',
  other: 'Abra o menu do navegador (⋮) e escolha "Instalar app" ou "Adicionar à tela inicial". Se a opção não aparecer, recarregue a página e tente de novo.',
};

export default function InstallButton({ visible, ready, platform, install, showHelp, closeHelp }) {
  if (!visible) return null;
  return (
    <>
      <button className={ready ? 'install ready' : 'install'} type="button" onClick={install}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Instalar app
      </button>
      {showHelp && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={closeHelp}>
          <div className="modal-in" onClick={(e) => e.stopPropagation()}>
            <h3 id="install-title">Instalar o Ar Puro</h3>
            <p>{HELP[platform] || HELP.other}</p>
            <p className="note">Instalado, ele abre como app, funciona sem internet e mantém seus registros.</p>
            <button className="pri" onClick={closeHelp}>Entendi</button>
          </div>
        </div>
      )}
    </>
  );
}
