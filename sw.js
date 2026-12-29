/*! Aria's World. Copyright (c) 2026 Atrido Studios FZ-LLC. All rights reserved.
 * Not open source: please don't copy, publish or sell it. https://www.atridostudios.com/copyright/ */
// Aria's World service worker: keeps the game playable offline once it has loaded,
// which is what makes the home-screen app work on a plane or in the car.
// Built by scripts/aria-pwa.ts, which fills in VERSION and ASSETS (paths relative to
// this file) and writes it to dist/arias-world/sw.js.
/* global self, caches, fetch, Response, URL, setTimeout */

const VERSION = "09c645789731";
const ASSETS = ["./","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","assets/0-BLRRzxoq.mp3","assets/1-B_3eg3J6.mp3","assets/10-DWgrOqyD.mp3","assets/100-CAZMca42.mp3","assets/11-Boo1Yn_d.mp3","assets/12-dpKL9iJC.mp3","assets/13-Bv2oZXTI.mp3","assets/14-BqppR2J3.mp3","assets/15-CNnhh2kG.mp3","assets/16-B_OoBRva.mp3","assets/17-B-yQWy9j.mp3","assets/18-CxLDLEtB.mp3","assets/19-5pBPxZ6Y.mp3","assets/2-CDYVKk6f.mp3","assets/20-BBEtslIe.mp3","assets/21-nMl4HAM7.mp3","assets/22-C9CpV3a_.mp3","assets/23-DsY_I_Ee.mp3","assets/24-CbITztIk.mp3","assets/25-BiA29TkH.mp3","assets/26-Cl4evpqL.mp3","assets/27-pfopmlEs.mp3","assets/28-C8efw4u8.mp3","assets/29-4adEoz3D.mp3","assets/3-BOaz87Yw.mp3","assets/30-BAImqj6S.mp3","assets/31-kgDMkxmf.mp3","assets/32-BPi4wNx1.mp3","assets/33-toPBjiFJ.mp3","assets/34-L1MT3uGN.mp3","assets/35-B4oKNXK4.mp3","assets/36-DPh8ZIpK.mp3","assets/37-9sjZHuJW.mp3","assets/38-MMl8_reK.mp3","assets/39-Bkuv4ngo.mp3","assets/4-BR0KPoDZ.mp3","assets/40-C2V_D-jw.mp3","assets/41-DbXRCvcF.mp3","assets/42-DzFc3sTJ.mp3","assets/43-BObB6DLQ.mp3","assets/44-CdmNqRgC.mp3","assets/45-B6k1RSgl.mp3","assets/46-CUp9lcoY.mp3","assets/47-tocyOF7v.mp3","assets/48-CtOpu9zG.mp3","assets/49-DMVxAf0L.mp3","assets/5-c5O12H1C.mp3","assets/50-B974Hsoy.mp3","assets/51-BfwpBqSi.mp3","assets/52-B9wBqRza.mp3","assets/53-C77E6JTv.mp3","assets/54-BZQJZSZm.mp3","assets/55-CPVd4JWE.mp3","assets/56-CuyChtuE.mp3","assets/57-J4YCS2_W.mp3","assets/58-D6MbuyKo.mp3","assets/59-D-cClPAK.mp3","assets/6-DCaAVMeo.mp3","assets/60-_4Zvu9Mb.mp3","assets/61-BN2vF29r.mp3","assets/62-CSA8354h.mp3","assets/63-C12jQQqx.mp3","assets/64-jaaFpdXM.mp3","assets/65-uTLAPjHw.mp3","assets/66-CIm6jD1A.mp3","assets/67-BIj6TFxi.mp3","assets/68-BMU26ou8.mp3","assets/69-Bc-UVLk8.mp3","assets/7-i8Ylnn88.mp3","assets/70-BoIUuvJ0.mp3","assets/71-4iLLscK2.mp3","assets/72-2lJhteUJ.mp3","assets/73-BRG_P6Xo.mp3","assets/74-B4P9nd9E.mp3","assets/75-6Sx2bUol.mp3","assets/76-503lAV0B.mp3","assets/77-CwrXmFXm.mp3","assets/78-sfe4iMrN.mp3","assets/79-mDKUoa6c.mp3","assets/8-NOaslpdi.mp3","assets/80-DiMAhRaZ.mp3","assets/81-BkqI6ACz.mp3","assets/82-Dbl9ozAZ.mp3","assets/83-Du-_maNe.mp3","assets/84-B0hdolfb.mp3","assets/85-BhFWFkp_.mp3","assets/86-CsNOLVTY.mp3","assets/87-COGB5giR.mp3","assets/88-6BK9YrRO.mp3","assets/89-CDDueVkG.mp3","assets/9-CmfUBcBB.mp3","assets/90-DQd2ktcB.mp3","assets/91-DPxyVkSE.mp3","assets/92-BrTJX6vD.mp3","assets/93-CmuT10nx.mp3","assets/94-DbU9TO1r.mp3","assets/95-BMTLhiDO.mp3","assets/96-Z8PQmWqV.mp3","assets/97-DzcN2xy-.mp3","assets/98-CEjv-_on.mp3","assets/99-CGFENFmp.mp3","assets/A-Cy-PIGmY.mp3","assets/A-VhKZlwyh.mp3","assets/B-DVGXCxax.mp3","assets/B-Lz7T1Y64.mp3","assets/C-BBcu0Hzk.mp3","assets/C-Ddh4f6mL.mp3","assets/D-B24y8zAZ.mp3","assets/D-DAQc0dz-.mp3","assets/E-BwfiiceK.mp3","assets/E-CL9lokOQ.mp3","assets/F-CaHnL2hF.mp3","assets/F-t5VR6irs.mp3","assets/G-DRrJx0wE.mp3","assets/G-atx2z0Wg.mp3","assets/H-Bel1gVxP.mp3","assets/H-DSlY47gq.mp3","assets/I-BJAaEuh-.mp3","assets/I-eng_g_pL.mp3","assets/J-D3B74CYx.mp3","assets/J-Y6yPxD_o.mp3","assets/K-DkBn0LYN.mp3","assets/L-DIr8IrK4.mp3","assets/L-ZJwYAvnu.mp3","assets/M-D0mjvA9o.mp3","assets/M-DQiNgq8J.mp3","assets/N-CWpLFQkP.mp3","assets/N-DEo15vlq.mp3","assets/O-C1NVITpk.mp3","assets/O-CsnRn_XJ.mp3","assets/P-BN75eZOS.mp3","assets/P-C3cs9lxe.mp3","assets/Q-CJmZ3CnG.mp3","assets/Q-deHalRew.mp3","assets/R-BlBhQNpE.mp3","assets/R-JatXU2Op.mp3","assets/S-BSasrS-P.mp3","assets/S-CizF7JT5.mp3","assets/T-e1QS6_OC.mp3","assets/T-zOC-0Zqf.mp3","assets/U-1BzvCJd8.mp3","assets/U-CkkJA0EV.mp3","assets/V-BpH4n3qr.mp3","assets/V-ecFeRLZ_.mp3","assets/W-B8LQw5HM.mp3","assets/W-DKKeeMw6.mp3","assets/X-D5ZONrmx.mp3","assets/X-ygzQyVaK.mp3","assets/Y-CHp2Ii3U.mp3","assets/Y-DF9MrQT2.mp3","assets/Z-brKafFX6.mp3","assets/Z-rJ6FTbWE.mp3","assets/a-hug-feels-good-v1xqbQWD.mp3","assets/a-tissue-for-the-tears-BI-2uM3l.mp3","assets/apple-D3TBcF2b.mp3","assets/apple-touch-icon-CK3wYNVi.png","assets/aria-BfgeRZGB.js","assets/aria-ZH11phqr.css","assets/art100-base-mZIraDWt.png","assets/art100-outline-CyPSvluD.png","assets/art101-base-CX5H4KLT.png","assets/art101-outline-DORTTaX8.png","assets/art102-base-BBfbnjTl.png","assets/art102-outline-2n1MR9-1.png","assets/art103-base-Vksfqgqe.png","assets/art103-outline-DfthiSzP.png","assets/art104-base-B4grth-F.png","assets/art104-outline-DMlrDCZI.png","assets/art105-base-CJnTY-lo.png","assets/art105-outline-CbAhb3Ge.png","assets/art106-base-CWiJ_kJJ.png","assets/art106-outline-CcHh2jm5.png","assets/art107-base-D8W4_o9I.png","assets/art107-outline-BoTsr2Uz.png","assets/art108-base-CIdgdw4p.png","assets/art108-outline-DSkoTiKG.png","assets/art109-base-BHl6epry.png","assets/art109-outline-B_hOPTx9.png","assets/art110-base-Ci3_B37Z.png","assets/art110-outline-D32uNgj0.png","assets/art111-base-Dim7LPd7.png","assets/art111-outline-DBym5wGQ.png","assets/art112-base-DGnqi1Uj.png","assets/art112-outline-DPcxV_to.png","assets/art113-base-DbO8cnsO.png","assets/art113-outline-CVvWAjMp.png","assets/art114-base-BLoI6KEy.png","assets/art114-outline-CURkONOn.png","assets/art115-base-BRhx9l7x.png","assets/art115-outline-DRcn5qmq.png","assets/art17-base-C5UDb_S8.png","assets/art17-outline-BTzdduGB.png","assets/art18-base-60JmtBvS.png","assets/art18-outline-BiLohMLL.png","assets/art19-base-CO3Hmaqh.png","assets/art19-outline-CCUbZFjM.png","assets/art21-base-CsoYdJo3.png","assets/art21-outline-B68M3dQd.png","assets/art23-base-xIgfPqi7.png","assets/art23-outline-BqB0SqXP.png","assets/art24-base-Dz3_zuja.png","assets/art24-outline-CUL9YRxi.png","assets/art25-base-CLJfU2-m.png","assets/art25-outline-CtFuSfW7.png","assets/art26-base-DkPHCHt1.png","assets/art26-outline-CjkA-HZX.png","assets/art27-base-CJta3bqH.png","assets/art27-outline-BPXHAa0U.png","assets/art28-base-BRCsZP2a.png","assets/art28-outline-CEgOvhsn.png","assets/art60-base-D-YgAme1.png","assets/art60-outline-ME0WdAaY.png","assets/art61-base-BBkczu2f.png","assets/art61-outline-C7BWCJp2.png","assets/art62-base-t9M7oGhI.png","assets/art62-outline-BqsCvUlV.png","assets/art63-base--GNKntfC.png","assets/art63-outline-HNucASWc.png","assets/art66-base-BhkN-oal.png","assets/art66-outline-C66aW38j.png","assets/art68-base-BBQAv78K.png","assets/art68-outline-nYa1u9wq.png","assets/art69-base-C5HueBGu.png","assets/art69-outline-CuRXNyKw.png","assets/art70-base-BvPxyCw9.png","assets/art70-outline-C3KhF_kE.png","assets/art71-base-BTVm6EBv.png","assets/art71-outline-zucWe2yx.png","assets/art84-base-BUiaISse.png","assets/art84-outline-DFxYaLbP.png","assets/art85-base-CHNZ54wq.png","assets/art85-outline-BRZvpiqF.png","assets/art86-base-WyJaqoVU.png","assets/art86-outline-D_tGVaDR.png","assets/art87-base-DIL-bPMB.png","assets/art87-outline-BVr9lT_W.png","assets/art88-base-ByL3JFkl.png","assets/art88-outline-Cj_RUlJD.png","assets/art89-base-KCngfJvZ.png","assets/art89-outline-T1-N9gOB.png","assets/art90-base-CJvHfhm7.png","assets/art90-outline-C4nE5yZx.png","assets/art99-base-D-dkU2Wd.png","assets/art99-outline-CF2lhB1d.png","assets/badge-bitna-D_p8DJ--.webp","assets/badge-briarrose-CZCGIoaV.webp","assets/badge-cinderella-C81Ds7cq.webp","assets/badge-dalia-ByZY4DaS.webp","assets/badge-juno-C-EorRnA.webp","assets/badge-mermaid-C11qIIp8.webp","assets/badge-snowwhite-Bi_HGTXw.webp","assets/balls-cqQ2AJz1.mp3","assets/bee-DGLw4X3H.mp3","assets/behind-the-curtain-DjhtXT12.mp3","assets/behind-the-pumpkin-CHgnEsvq.mp3","assets/behind-the-tree-CzDNWudS.mp3","assets/bgm-ColMhj51.mp3","assets/big-ZuRt3p8y.mp3","assets/bitna-DDyESHzW.webp","assets/blocks-DCluex9c.mp3","assets/blue-BvXkDsVr.mp3","assets/boats-DnhBR-51.mp3","assets/body-amber-ZMtjbMij.png","assets/body-brown-DkXt3hW6.png","assets/body-deep-Cv5oaJZP.png","assets/body-fair--9koRBW_.png","assets/body-rose-CSGlgZy9.png","assets/body-tan-CY9Y6mf5.png","assets/box-BTdo3g81.mp3","assets/breathe-in-and-out-VmCGtQqo.mp3","assets/briarrose-D0no6KUT.webp","assets/bunny-CgElm_xL.webp","assets/bunny-feels-cross-BlBd9kfj.mp3","assets/bunny-feels-happy-Co556WU3.mp3","assets/bunny-feels-proud-DeXtIqzd.mp3","assets/bunny-feels-sad-BZq5i3Jb.mp3","assets/bunny-feels-shy-JrwhxxDT.mp3","assets/bunny-feels-surprised-CWD_fh7U.mp3","assets/bunny-feels-worried-hl_1sQI9.mp3","assets/byline-BYY7Uq9O.svg","assets/can-you-be-very-small-and-very-big-BqCvKowe.mp3","assets/can-you-find-something-blue-in-the-room-B2mD2gfB.mp3","assets/can-you-find-something-green-in-the-room-Cdfg2TAs.mp3","assets/can-you-find-something-orange-in-the-room-Br3HOdXs.mp3","assets/can-you-find-something-pink-in-the-room-SXQbvSLz.mp3","assets/can-you-find-something-purple-in-the-room-DRvihzdA.mp3","assets/can-you-find-something-red-in-the-room-DXxlDeQB.mp3","assets/can-you-find-something-yellow-in-the-room-CMBW7KRd.mp3","assets/can-you-move-like-a-bunny-Cv06hynD.mp3","assets/can-you-move-like-a-cat-C6-JB9KE.mp3","assets/can-you-move-like-a-chick-DmXxXjow.mp3","assets/can-you-move-like-a-crab-J6bqp_HM.mp3","assets/can-you-move-like-a-dolphin-5Xrsz54g.mp3","assets/can-you-move-like-a-giraffe-Cxb-Ohm3.mp3","assets/can-you-move-like-a-jellyfish-BJ2UDlCZ.mp3","assets/can-you-move-like-a-parasaurolophus-CW4nurI1.mp3","assets/can-you-move-like-a-pterodactyl-C8cXYjkt.mp3","assets/can-you-move-like-a-seahorse-D7ZnXnkb.mp3","assets/can-you-move-like-a-snail-C51tCE3h.mp3","assets/can-you-move-like-a-starfish-psBKpm4_.mp3","assets/can-you-move-like-a-stegosaurus-CYyD0Ofb.mp3","assets/can-you-move-like-a-tiger-H7tKrLq-.mp3","assets/can-you-move-like-a-triceratops-BDtclEUa.mp3","assets/can-you-move-like-a-whale-BZPm8Jca.mp3","assets/can-you-move-like-an-ankylosaurus-Bqd1LU72.mp3","assets/can-you-move-like-an-elephant-BZKsbU_z.mp3","assets/can-you-move-like-an-octopus-D5FuNh2w.mp3","assets/can-you-tidy-up-one-toy-together-Dbk6CG6D.mp3","assets/car-DpxT7WGk.mp3","assets/cars-BgG40EaU.mp3","assets/castle-CJixUuV6.webp","assets/cat-CuX4WGLe.mp3","assets/cat-feels-cross-Tdfn4-QF.mp3","assets/cat-feels-happy-823hfVm6.mp3","assets/cat-feels-proud-vWPzuhGq.mp3","assets/cat-feels-sad-BmiBXBnA.mp3","assets/cat-feels-shy-B7iT21It.mp3","assets/cat-feels-surprised-C3Yq0X-B.mp3","assets/cat-feels-worried-CvSi4_cl.mp3","assets/cinderella-BT1Ucad8.webp","assets/clap-clap-stomp-can-you-do-it-together-CBNA0GM1.mp3","assets/clap-stomp-clap-stomp-can-you-do-it-together-ChAlbuXH.mp3","assets/clap-stomp-hands-up-can-you-do-it-together-DuD4VM07.mp3","assets/clap-stomp-stomp-can-you-do-it-together-C0y_DuD5.mp3","assets/coach-CUtDhvQD.webp","assets/comet-HhjVpEEN.webp","assets/crown-DxFcCzYp.webp","assets/dalia-D7v4XyZ8.webp","assets/dinosaurs-C7koZ5OW.mp3","assets/dog-feels-cross-B40fF4d7.mp3","assets/dog-feels-happy-Cdbn0IvE.mp3","assets/dog-feels-proud-DPgLcHfd.mp3","assets/dog-feels-sad-DtOkgVuM.mp3","assets/dog-feels-shy-CYOYkUQW.mp3","assets/dog-feels-surprised-BqCpRJxU.mp3","assets/dog-feels-worried-BoloQLQF.mp3","assets/duck-BdEP_cOl.mp3","assets/ducks-Du3rHO2s.mp3","assets/elephant-B6qksN7k.mp3","assets/eraser-KKRw-XP_.png","assets/favicon-B92D7X56.png","assets/fish-CFYtyIZY.mp3","assets/fox-4UcWZO3Z.mp3","assets/give-each-other-a-big-hug-DP7Ofcmq.mp3","assets/grapes-BR0jg0xD.mp3","assets/green-BD0Zwdgz.mp3","assets/guitar-DQ8YyOlT.webp","assets/hands-in-front-of-your-eyes-peekaboo-B-Lg62o5.mp3","assets/hat-CHUTlGqw.mp3","assets/heart-DFt8lpSB.webp","assets/hello-friend-Bvt9S7-o.mp3","assets/hold-hands-and-squeeze-vB_FNfRq.mp3","assets/hooray-CGMOm3tV.mp3","assets/house-CMnyTqNU.mp3","assets/how-does-bunny-feel-CEzj6z6N.mp3","assets/how-does-cat-feel-dgzQbyx8.mp3","assets/how-does-dog-feel-CDlBg8N5.mp3","assets/how-does-mouse-feel-DF7Vij2v.mp3","assets/i-am-here-with-you-CtI1K22z.mp3","assets/icon-192-DqeSJd7_.png","assets/igloo-BO1pHfEs.mp3","assets/in-front-of-the-curtain-CccBPmSb.mp3","assets/in-front-of-the-flower-pot-DxnvnATG.mp3","assets/in-front-of-the-pumpkin-B42iv6oX.mp3","assets/in-the-basket-C-K9rs_H.mp3","assets/in-the-box-8AUGLf57.mp3","assets/in-the-flower-pot-DqmOIySW.mp3","assets/jellyfish-lhk6WyQ5.mp3","assets/juno-CEPkK-Y_.webp","assets/kite-BXrYWzAA.mp3","assets/land-animals-Dq2i5ugm.mp3","assets/lightstick-DZAiknDG.webp","assets/lion-BrBMf9m8.mp3","assets/logo-CQFH0jI_.png","assets/make-your-most-surprised-face-jW62LURl.mp3","assets/make-your-own-beat-18ciemEW.mp3","assets/mermaid-ChBd3dh2.webp","assets/mic-BmnYQcwn.webp","assets/middle-LjhwY_W4.mp3","assets/mode-beat-Q2R8OVIv.webp","assets/mode-color-BNl7xXg6.webp","assets/mode-count-D6vwM7QF.webp","assets/mode-dress-rNtQVzgP.webp","assets/mode-feelings-B3GKCSfL.webp","assets/mode-garden-mTLOZ9hN.webp","assets/mode-hide-CUTGCLJ5.webp","assets/mode-learn-BgLwqKT7.webp","assets/mode-match-q_JhXKjg.webp","assets/mode-memory-CwYsI2K5.webp","assets/mode-sketch-Bz9fMEAp.webp","assets/mode-tidy-C7qK6K0g.webp","assets/mode-trace-Kw4TrEFj.webp","assets/mode-tug-Bwp9nDFM.webp","assets/moon-CEdzIfGF.webp","assets/moon-Canyxp0Q.mp3","assets/mouse-DzgCscs2.mp3","assets/mouse-feels-cross-Co_1C7pk.mp3","assets/mouse-feels-happy-DeyJkq5m.mp3","assets/mouse-feels-proud-B2c3GwWd.mp3","assets/mouse-feels-sad-XCZcFK_h.mp3","assets/mouse-feels-shy-CYv9G6eF.mp3","assets/mouse-feels-surprised-C1_58G9X.mp3","assets/mouse-feels-worried-KT0On_xC.mp3","assets/nest-Cz-_da7y.mp3","assets/next-to-the-basket-23yghYd6.mp3","assets/next-to-the-box-D--OmS1I.mp3","assets/next-to-the-tree-CzkYDFG5.mp3","assets/now-another-way-viFbB94w.mp3","assets/octopus-DJiKy6Fd.mp3","assets/on-the-bed-CKQdzPw1.mp3","assets/on-the-bench-5CW4I6yb.mp3","assets/on-the-table-B91QTklK.mp3","assets/orange-Duuxdpz3.mp3","assets/pa-bouquet-oTPLV0IS.png","assets/pa-guitar-J3j5CoFS.png","assets/pa-lantern-CgKHpnek.png","assets/pa-lightstick-Bxkr6Ta9.png","assets/pa-mic-ONTj5uvx.png","assets/pa-shell-lldpfztQ.png","assets/pa-wand-D1Tq-9Lm.png","assets/pan-0bnN-xpN.mp3","assets/pb-jeans-D-i-7-hL.png","assets/pb-shorts-CXfpnOMp.png","assets/pb-skirt-B-01wfSi.png","assets/pb-stage-BB1Xncqe.png","assets/pb-starskirt-D_jdG0UZ.png","assets/pd-blue-gown-DHLKD1kZ.png","assets/pd-briar-DjwZmUwF.png","assets/pd-comet-CaTkGE3P.png","assets/pd-hazel-DX3iiyV-.png","assets/pd-party-BP3SWMuJ.png","assets/pd-pink-gown-CXle4Ue5.png","assets/pd-sundress-BrnDrK8T.png","assets/pd-tide-Cww5hxDn.png","assets/pd-winter-WUmJd0Wk.png","assets/pe-hearts-D7eRorkW.png","assets/pe-moons-CubCkvqU.png","assets/pe-pearls-CBlWTkmx.png","assets/pe-stars-BDnOzC8D.png","assets/pf-butterfly-PIYiz91l.png","assets/pf-freckles-B1bZ0nQb.png","assets/pf-hearts-l_kJh0G5.png","assets/pf-stars-DMBYTu-X.png","assets/pf-whiskers-XlOZMoaQ.png","assets/ph-beret-D2M2QE0u.png","assets/ph-bob-DOV3RI2y.png","assets/ph-bow-8VrWGDNS.png","assets/ph-braid-iHWLX30J.png","assets/ph-braids-BOireopx.png","assets/ph-buns-vhB5OKY-.png","assets/ph-crown-Bffq0FXO.png","assets/ph-curly-DNjzUPp5.png","assets/ph-halfbuns-WsbFOASR.png","assets/ph-hazelcrown-D0bfIwJN.png","assets/ph-headset-DAiTY5gU.png","assets/ph-long-DficTDzb.png","assets/ph-pearlcrown-BNpII9Ly.png","assets/ph-ponytail-BECEFV35.png","assets/ph-rosecrown-1RWGxSgx.png","assets/ph-snowcrown-BY-ne0qb.png","assets/ph-starclips-Ba7XCfbM.png","assets/pig-BIO4kfG7.mp3","assets/pink-DSHMxYwj.mp3","assets/pk-butterflywings-BgrEmPgk.png","assets/pk-cape-Bfk5gnUv.png","assets/pk-fairywings-Bj8ydQG_.png","assets/pk-snowcape-D_Oy_GU5.png","assets/pop-CREIkYDU.mp3","assets/ps-boots-DRsoklJ_.png","assets/ps-flats-IrmPjw0I.png","assets/ps-gold-CCCeNpHe.png","assets/ps-sneakers-BqsPW5wu.png","assets/ps-snow-021GpGfU.png","assets/ps-star-Nlbm5lEy.png","assets/pt-beat-DG6Rtihs.png","assets/pt-comet-Bo8fhZZK.png","assets/pt-hoodie-C7O9FCWg.png","assets/pt-tee-sUwc6BnN.png","assets/purple-BDSzLRem.mp3","assets/put-bunny-gFqQDOfl.mp3","assets/put-every-toy-in-its-box-DaLP206s.mp3","assets/put-your-hands-behind-your-back-DTaOhNcl.mp3","assets/put-your-hands-on-your-head-CcfnNCgc.mp3","assets/put-your-hands-under-your-chin-BoJqua28.mp3","assets/queen-Cl_4Jsbc.mp3","assets/rainbow-C5_1FtK7.mp3","assets/red-CGXxKX9o.mp3","assets/regions-o3jfDsdj.wasm","assets/rockets-T3Jb15Wr.mp3","assets/rose-3sxv-F6l.webp","assets/say-it-with-me-CQevyxpc.mp3","assets/sea-animals-DgLRpKR6.mp3","assets/sharing-is-nice-CDua-if5.mp3","assets/show-each-other-your-biggest-smile-tUcny9bD.mp3","assets/slipper-BcOJzDRu.webp","assets/small-Cg8Gr4FQ.mp3","assets/snail-C7bVNKl3.mp3","assets/snowwhite-B5tuax_Z.webp","assets/socks-MlPe2fDn.mp3","assets/spoon-Dm9v60vM.mp3","assets/stand-up-tall-and-proud-Cdy4FDRN.mp3","assets/star-D6D1xQeb.mp3","assets/sun-DyLGVY0w.mp3","assets/take-one-deep-breath-together-Du3omAcX.mp3","assets/teddy-bears-DpP_L4D7.mp3","assets/they-rhyme-DZeBIy8M.mp3","assets/tree-BBok_HaA.mp3","assets/truck-D7oKBdtO.mp3","assets/turtle-DXP5hglY.mp3","assets/umbrella-BErtV-y7.mp3","assets/under-the-bed-CoHxwpai.mp3","assets/under-the-bench-0_uyoPx4.mp3","assets/under-the-table-DnlCah7N.mp3","assets/unicorn-DsFxieRm.webp","assets/van-DEhjHH5o.mp3","assets/wand-CrTmlLk8.webp","assets/wave-hello-to-each-other-dcXOy25V.mp3","assets/we-can-do-it-together-zQvLZ6XI.mp3","assets/whale-DWXrwjbV.mp3","assets/what-comes-here-7bMdsTX6.mp3","assets/what-comes-next-CSIaIaHO.mp3","assets/what-kind-thing-can-we-do-B8DVYKdw.mp3","assets/where-is-bunny-ooc0NPaM.mp3","assets/which-one-rhymes-with-BjDViKXk.mp3","assets/which-one-starts-with-6UmB0BTS.mp3","assets/yarn-CZmiARyW.mp3","assets/yellow-B7Ds14_o.mp3","assets/your-own-beat-can-you-do-it-together-Cv43kvO4.mp3","assets/zebra-DB7puACp.mp3"];
const PREFIX = 'arias-world-';
const CACHE = PREFIX + VERSION;
const scope = new URL('./', self.location.href);
const INDEX = scope.href;
const precached = new Set(ASSETS.map((a) => new URL(a, scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        ASSETS.map(async (asset) => {
          const url = new URL(asset, scope).href;
          // Hashed files never change, so reuse the copy from the last version.
          const old = url === INDEX ? undefined : await caches.match(url);
          if (old) return cache.put(url, old);
          return save(cache, url);
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

/** Downloads one file into the cache. There are hundreds, and now and then the server is too busy for
 * one of them (503) or the connection drops. One missing file means no offline play at all, so it is
 * asked for again, waiting a little longer each time (about 1, 2, 4 and 8 seconds). */
async function save(cache, url) {
  for (let wait = 1000; ; wait *= 2) {
    let problem, again = true;
    try {
      const res = await fetch(url, { cache: 'reload' });
      if (res.ok) return await cache.put(url, res);
      problem = new Error(`${url}: HTTP ${res.status}`);
      // A file that isn't there won't be there in a second either.
      again = res.status >= 500 || res.status === 429 || res.status === 408;
    } catch (e) {
      problem = e;
    }
    if (!again || wait > 8000) throw problem;
    // Not all at the same moment, or the server is just as busy the next time.
    await new Promise((r) => setTimeout(r, wait * (0.75 + Math.random() / 2)));
  }
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Keep the previous version too, so a page that is still open can finish loading
      // its pictures. Cache names are listed oldest first.
      const ours = (await caches.keys()).filter((k) => k.startsWith(PREFIX) && k !== CACHE);
      await Promise.all(ours.slice(0, -1).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;

  if (req.mode === 'navigate') {
    event.respondWith(page(req));
  } else {
    event.respondWith(asset(req, url.origin + url.pathname));
  }
});

/** The saved copy of a file: this version's own first. The previous version is still saved too
 * (see activate), and searching everything would find that one first: its page then asks for
 * files this version doesn't have, and offline the game wouldn't open. */
async function saved(key) {
  const own = precached.has(key) ? await (await caches.open(CACHE)).match(key) : undefined;
  return own ?? caches.match(key);
}

/** The game page: fresh from the network when it answers in time, else the saved copy. */
async function page(req) {
  const cached = saved(INDEX);
  try {
    // Bypass the browser's HTTP cache so a new version shows up right after it's published.
    // Offline, fetch fails at once; the timeout only covers a very slow connection.
    const res = await Promise.race([
      fetch(req, { cache: 'no-cache' }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('slow network')), 8000)),
    ]);
    if (res.ok) return res;
  } catch {
    // offline or slow: use the saved page
  }
  return (await cached) ?? fetch(req);
}

/** Pictures, sounds, code: always from the cache. Music and video need Range support. */
async function asset(req, key) {
  const cached = await saved(key);
  if (!cached) return fetch(req);
  const range = req.headers.get('range');
  if (!range) return cached;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  const blob = await cached.blob();
  if (!m || (m[1] === '' && m[2] === '')) return new Response(blob, { status: 200, headers: cached.headers });
  const size = blob.size;
  const start = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1]);
  const end = m[1] !== '' && m[2] !== '' ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': cached.headers.get('Content-Type') ?? blob.type,
      'Content-Length': String(end - start + 1),
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Accept-Ranges': 'bytes',
    },
  });
}
