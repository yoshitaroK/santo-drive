#!/bin/bash
# まとめて文法チェック＋組み立て
cd "$(dirname "$0")/.."; T=$(mktemp --suffix=.js); cat src/{1_base,gfx,gfx_new,3_draw,3a_draw_new,3b_tree,4_town,4n_niigata,4s_shanghai,4b_balka,4p_ports,5a_cars,5b_cars_new,5_traffic,6_drive,6a_ride,6b_walk,6c_ship,6d_battle,6e_bot,6f_fighter,6g_battle_ui,7_sky,7a_snow,8_ui,8a_hands,9_loop}.js > $T; node --check $T && python3 build.py
