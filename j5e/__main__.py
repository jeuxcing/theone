import argparse
from pathlib import Path
from signal import signal, SIGINT

from j5e.engine.GameEngine import GameEngine
from j5e.control.NetworkControler import NetworkControler


# Liste des niveaux par defaut : theone/levels/levels.txt
DEFAULT_LEVELS = Path(__file__).resolve().parent.parent / "levels" / "levels.txt"


def main():
    parser = argparse.ArgumentParser(prog="python -m j5e", description="Lance le moteur de jeu.")
    parser.add_argument("levels", nargs="?", default=DEFAULT_LEVELS, type=Path,
                        help=f"fichier listant les niveaux a jouer (defaut : {DEFAULT_LEVELS})")
    args = parser.parse_args()

    # Construction des objets de jeu
    gameEngine = GameEngine()
    gameEngine.load_levels(args.levels)

    net_ctrl = NetworkControler(gameEngine)
    gameEngine.set_ctrl(net_ctrl)

    # Demarrage des threads
    gameEngine.start()
    net_ctrl.start()

    # Enregistrement des signaux d'interruption
    def signal_handler(sig, frame):
        print('Ctrl+C pressé !')
        net_ctrl.stop()
        gameEngine.stop_thread()
    signal(SIGINT, signal_handler)

    # Attente des threads pour conclure le programme
    net_ctrl.join()
    print("net_ctrl join")
    gameEngine.join()
    print("gameEngine join")

    print("fin du main")


if __name__ == "__main__":
    main()
