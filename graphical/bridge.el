;;; bridge.el --- batch adapter exposing dunnet.el to a graphical frontend -*- lexical-binding: t; -*-

;; This file does NOT modify any game logic.  It loads the unmodified
;; dunnet.el, runs it exactly like `dun--batch' does, and adds one thing:
;; before every input read, it prints a machine-readable snapshot of the
;; game state (used by the frontend only for *rendering*), followed by an
;; ##AWAIT## marker so the frontend knows the game is waiting for input.
;;
;; All input still goes through dunnet's own parsers, so an action is
;; possible through this bridge if and only if it is possible in the
;; plain command-line game, with identical effects.

(setq load-prefix (file-name-directory load-file-name))
(load (expand-file-name "../dunnet.el" load-prefix))

(require 'json)

(defun bridge--bool (x) (if x t :false))

(defun bridge--room-lit-p ()
  (not (and (not (member dun-current-room dun-light-rooms))
            (not (member obj-lamp dun-inventory))
            (not (member obj-lamp (nth dun-current-room dun-room-objects))))))

(defun bridge--state-json ()
  (json-serialize
   `( :mode ,(symbol-name dungeon-mode)
      :room ,dun-current-room
      :dead ,(bridge--bool dun-dead)
      :endgame ,(bridge--bool dun-endgame)
      :inbus ,(bridge--bool dun-inbus)
      :lit ,(bridge--bool (bridge--room-lit-p))
      :inventory ,(vconcat dun-inventory)
      :objects ,(vconcat (nth dun-current-room dun-room-objects))
      :silents ,(vconcat (nth dun-current-room dun-room-silents))
      :jar ,(vconcat dun-jar)
      :exits ,(vconcat (nth dun-current-room dungeon-map))
      :sauna ,dun-sauna-level
      :hole ,(bridge--bool dun-hole)
      :computer ,(bridge--bool dun-computer)
      :floppy ,(bridge--bool dun-floppy)
      :key-level ,dun-key-level
      :logged-in ,(bridge--bool dun-logged-in)
      :wizard ,(bridge--bool dun-wizard)
      :score ,(if dun-endgame (dun-endgame-score) (dun-reg-score))
      :question ,(or dun-endgame-question "")
      :visited ,(vconcat dun-visited))))

(defun bridge--init-json ()
  "One-time static data dump: room names, object vocabulary, labels."
  (let ((canonical (make-hash-table :test 'eq)))
    ;; first alias listed in dun-objnames is the canonical name
    (dolist (pair dun-objnames)
      (unless (gethash (cdr pair) canonical)
        (puthash (cdr pair) (symbol-name (car pair)) canonical)))
    (json-serialize
     `( :rooms ,(vconcat (mapcar (lambda (r) (cadr r)) dun-rooms))
        :descs ,(vconcat (mapcar (lambda (r) (car r)) dun-rooms))
        :objnames ,(let (kv)
                     (maphash (lambda (k v)
                                (push v kv) (push (intern (number-to-string k)) kv))
                              canonical)
                     kv)
        :objlabels ,(vconcat (mapcar (lambda (o) (cadr o)) dun-objects))
        :permlabels ,(vconcat (mapcar (lambda (o) (or (cadr o) "")) dun-perm-objects))
        :ignore ,(vconcat (mapcar #'symbol-name dun-ignore))))))

(defun bridge-read-line ()
  (send-string-to-terminal
   (concat "\n##STATE##" (bridge--state-json) "\n##AWAIT##\n"))
  (read-from-minibuffer "" nil dungeon-batch-map))

;; Exactly what dun--batch does, but with our read-line.
(fset 'dun-mprinc #'dun-batch-mprinc)
(fset 'dun-mprincl #'dun-batch-mprincl)
(fset 'dun-vparse #'dun-batch-parse)
(fset 'dun-parse2 #'dun-batch-parse2)
(fset 'dun-read-line #'bridge-read-line)
(fset 'dun-dos-interface #'dun-batch-dos-interface)
(fset 'dun-unix-interface #'dun-batch-unix-interface)
(setq dun-batch-mode t)

(send-string-to-terminal
 (concat "##INIT##" (bridge--init-json) "\n"))
(dun-mprinc "\n")
(dun-batch-loop)

;; Reached when the game ends (death or quit): emit a final state so the
;; frontend can render the game-over screen with the last score.
(send-string-to-terminal
 (concat "\n##STATE##" (bridge--state-json) "\n##GAMEOVER##\n"))
