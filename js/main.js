/* ============================================
   和和新材 H&H — Interactions v2.5
   揭示动画 · 数字计数 · 视差 · 全局检索 · 表单协同
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

    /* ---------- 页面加载完成 → 触发英雄区揭示 ---------- */
    requestAnimationFrame(function () {
        setTimeout(function () {
            document.body.classList.add('loaded');
        }, 120);
    });

    /* ---------- 导航栏：滚动态 + 下滑隐藏/上滑显示 ---------- */
    const header = document.querySelector('.header');
    let lastScrollY = window.scrollY;
    let ticking = false;

    function handleHeader() {
        if (!header) { ticking = false; return; }
        const y = window.scrollY;
        const hasDarkBanner = document.querySelector('.hero, .page-banner, .news-detail-hero');

        if (!hasDarkBanner || y > 48) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
            header.classList.remove('hidden');
        }

        // 仅在首页全屏英雄区做下滑隐藏逻辑，子页面常驻便于配合吸顶Tab
        const isHome = document.querySelector('.hero');
        if (isHome && y > 520) {
            if (y > lastScrollY + 5) {
                header.classList.add('hidden');
            } else if (y < lastScrollY - 5) {
                header.classList.remove('hidden');
            }
        }
        lastScrollY = y;
        ticking = false;
    }

    if (header) {
        window.addEventListener('scroll', function () {
            if (!ticking) {
                window.requestAnimationFrame(handleHeader);
                ticking = true;
            }
        }, { passive: true });
        handleHeader();
    }

    /* ---------- 移动端菜单与二级折叠 ---------- */
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', function () {
            menuToggle.classList.toggle('active');
            nav.classList.toggle('active');
        });

        document.querySelectorAll('.has-dropdown > .nav-link').forEach(function (parentLink) {
            parentLink.addEventListener('click', function (e) {
                if (window.innerWidth <= 992) {
                    const item = this.parentElement;
                    if (!item.classList.contains('active')) {
                        e.preventDefault();
                        document.querySelectorAll('.has-dropdown.active').forEach(function (other) {
                            if (other !== item) other.classList.remove('active');
                        });
                        item.classList.add('active');
                    }
                }
            });
        });

        document.querySelectorAll('.nav-item:not(.has-dropdown) .nav-link, .dropdown a').forEach(function (link) {
            link.addEventListener('click', function () {
                if (window.innerWidth <= 992) {
                    menuToggle.classList.remove('active');
                    nav.classList.remove('active');
                }
            });
        });
    }

    /* ---------- 品牌轮播（支持4品牌） ---------- */
    const brandSlides = document.querySelectorAll('.brand-slide');
    const brandDots = document.querySelectorAll('.brand-dot');
    let currentSlide = 0;
    let slideInterval;

    function showSlide(index) {
        brandSlides.forEach(function (slide, i) {
            slide.classList.toggle('active', i === index);
        });
        brandDots.forEach(function (dot, i) {
            dot.classList.toggle('active', i === index);
        });
        currentSlide = index;
    }

    function nextSlide() {
        showSlide((currentSlide + 1) % brandSlides.length);
    }

    if (brandSlides.length > 0) {
        showSlide(0);
        slideInterval = setInterval(nextSlide, 5000);

        brandDots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                clearInterval(slideInterval);
                showSlide(index);
                slideInterval = setInterval(nextSlide, 5000);
            });
        });

        const slider = document.querySelector('.brand-slider');
        if (slider) {
            slider.addEventListener('mouseenter', function () { clearInterval(slideInterval); });
            slider.addEventListener('mouseleave', function () { slideInterval = setInterval(nextSlide, 5000); });
        }
    }

    /* ---------- 进入视口揭示动画（兼容 .fade-in 与 [data-reveal]） ---------- */
    const revealSelector = '.fade-in, [data-reveal]';

    function markVisible(el) {
        el.classList.add('visible');
        el.classList.add('revealed');
    }

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    markVisible(entry.target);
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

        function observeReveals(root) {
            root.querySelectorAll(revealSelector).forEach(function (el) {
                if (!el.classList.contains('revealed')) revealObserver.observe(el);
            });
        }
        observeReveals(document);

        const mo = new MutationObserver(function (mutations) {
            mutations.forEach(function (m) {
                m.addedNodes.forEach(function (node) {
                    if (node.nodeType !== 1) return;
                    if (node.matches && node.matches(revealSelector)) revealObserver.observe(node);
                    if (node.querySelectorAll) observeReveals(node);
                });
            });
        });
        mo.observe(document.body, { childList: true, subtree: true });
    } else {
        document.querySelectorAll(revealSelector).forEach(markVisible);
    }

    /* ---------- 数字计数器 ---------- */
    const counters = document.querySelectorAll('[data-count]');

    function animateCounter(el) {
        const target = parseInt(el.getAttribute('data-count'), 10);
        const useComma = el.hasAttribute('data-comma');
        const duration = 1600;
        const start = performance.now();

        function formatVal(v) {
            return useComma ? v.toLocaleString('en-US') : String(v);
        }

        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            el.textContent = formatVal(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    if (counters.length > 0 && 'IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });
        counters.forEach(function (el) { counterObserver.observe(el); });
    } else {
        counters.forEach(function (el) {
            el.textContent = el.getAttribute('data-count');
        });
    }

    /* ---------- 视差滚动 ---------- */
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    let parallaxTicking = false;

    function updateParallax() {
        parallaxEls.forEach(function (el) {
            const speed = parseFloat(el.getAttribute('data-parallax')) || 0.2;
            const rect = el.parentElement.getBoundingClientRect();
            if (rect.bottom > 0 && rect.top < window.innerHeight) {
                const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
                el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
            }
        });
        parallaxTicking = false;
    }

    if (parallaxEls.length > 0 && window.innerWidth > 992) {
        window.addEventListener('scroll', function () {
            if (!parallaxTicking) {
                window.requestAnimationFrame(updateParallax);
                parallaxTicking = true;
            }
        }, { passive: true });
        updateParallax();
    }

    /* ---------- 返回顶部 ---------- */
    document.querySelectorAll('.sidebar-item.top').forEach(function (btn) {
        btn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    /* ---------- 全站智能检索（顶栏按钮 + 页脚搜索框 + Ctrl/Cmd+K） ---------- */
    const SITE_INDEX = [
        { c: '核心产品', t: '隐形车衣 (PPF)', d: '光学级脂肪族TPU · AIOC一体式复合 · 6.5–9.5mil · 亮度提升40% · 划痕自修复', u: 'product.html?id=5', k: ['隐形车衣','ppf','漆面保护膜','透明车衣','疏水','亲水','哑光','秒修','科思创','万华','tpu'] },
        { c: '核心产品', t: 'TPU全彩改色车衣', d: '182款潮流色库（水晶/金属/珠光/双色/特创） · AIOC液态TPU化学交联 · 6年质保', u: 'product.html?id=4', k: ['改色车衣','tpu改色','全彩车衣','色卡','182色','液态金属银','冰莓粉','战斗灰','t/camaa 013'] },
        { c: '核心产品', t: '汽车太阳膜 / 窗膜', d: '磁控双银SK · 4mil安全防爆KD · 5G护肤防晒WSPF · 纳米陶瓷KY · UV阻隔99%+', u: 'product.html?id=3', k: ['太阳膜','窗膜','隔热膜','磁控双银','纳米陶瓷','防爆膜','uv400','5g','sk70','wspf70','kd70'] },
        { c: '核心产品', t: '天窗冰甲 & 建筑家居膜', d: '全景天窗高隔热防爆TPU冰甲 · 99%抗紫外线 · 建筑幕墙与家居台面防护延展', u: 'product.html?id=2', k: ['天窗冰甲','冰甲','全景天窗','防爆','建筑膜','家居膜','隔热'] },
        { c: '核心产品', t: '新能源电池膜材', d: '气凝胶阻燃封装膜 · CCS热压绝缘膜 · 电芯蓝膜 · UL94 V-0阻燃 · 高耐压抗穿刺', u: 'product.html?id=1', k: ['新能源','电池膜','气凝胶','ccs','热压膜','蓝膜','绝缘膜','阻燃','v-0','电磁屏蔽','储能'] },
        { c: '品牌矩阵', t: '和膜 HAMOREY', d: '高端旗舰车膜品牌 · 行业首倡「全车资产管家」 · 以「和」为道，膜护新生', u: 'brand.html?b=hemo', k: ['和膜','hamorey','全车资产管家','高端品牌'] },
        { c: '品牌矩阵', t: '和膜和彩', d: '时尚改色与漆面守护品牌 · 车是移动的家，和膜和彩守护她 · 门店赋能生态', u: 'brand.html?b=hecai', k: ['和膜和彩','和彩','守护','共富'] },
        { c: '品牌矩阵', t: 'KAKA 汽车膜', d: '主机厂与百强4S集团优选品牌 · 更多保护，更多可能 · 全场景防护方案', u: 'brand.html?b=kaka', k: ['kaka','卡卡','4s','主机厂','奥迪','奇瑞'] },
        { c: '品牌矩阵', t: 'H&H 全球海外品牌', d: 'A FILM FOR YOUR CAR. A HOME FOR LOVE · 跃进橙视觉体系 · 链接全球50+国家市场', u: 'brand.html?b=hh', k: ['h&h','hh','海外品牌','出海','global','跃进橙'] },
        { c: '关于和和', t: '集团概况与智造基地', d: '股票代码 870328 · 2004年创立 · 上海研发运营总部 + 安徽广德40,000㎡与江苏启东30,000㎡基地', u: 'about.html', k: ['关于','简介','870328','新三板','上市','广德','启东','上海总部','产能'] },
        { c: '关于和和', t: '发展历程 (2004–2026)', d: '二十二年高分子功能膜材深耕，从热熔胶膜到全链车膜智造与全球化布局', u: 'about.html#strength', k: ['历程','历史','时间轴','2004','2016','2019','2026'] },
        { c: '权威背书', t: '资质认证、标准起草与主机厂合作', d: 'IATF 16949 · ISO 9001 · ISO 14001 · 国家高新技术企业 · 《TPU改色车衣》团体标准主起草单位', u: 'about.html#honors', k: ['认证','证书','iatf16949','16949','iso9001','iso14001','sgs','高新技术企业','专精特新','团体标准','主机厂','一汽奥迪','长城','奇瑞'] },
        { c: '创新智造', t: '偃月实验室 & 三大核心实验室', d: '博士领衔高分子与色彩科学团队 · 109+项国家专利（28项发明专利） · 八大耐候实测基地', u: 'innovation.html#lab', k: ['创新','偃月实验室','研发','博士','专利','109','120','耐候测试'] },
        { c: '创新智造', t: '千级无尘智造与 2000 项严苛品控', d: 'AIOC一体式复合技术 · 13+条流延/涂布/分切线 · 1000h+老化测试 · 一物一码电子质保溯源', u: 'innovation.html#manufacturing', k: ['智造','无尘车间','千级','涂布','流延','aioc','品控','2000','一物一码','电子质保','溯源'] },
        { c: '新闻动态', t: '和和新材赴约2026德国法兰克福汽配展', d: '亮相 Automechanika Frankfurt 10.2 E46 展位，双聚碳车衣新品燃动欧洲市场', u: 'news-detail-38.html', k: ['法兰克福','德国','欧洲','展会','双聚碳','automechanika'] },
        { c: '新闻动态', t: 'H&H 全球海外品牌正式启动，首批产品顺利出货', d: '源自东方和合哲学，首批全系车膜装运出海，链接全球汽车后市场', u: 'news-detail-39.html', k: ['h&h启动','出海','首批出货','2026'] },
        { c: '新闻动态', t: '征战四大洲！全球展会季火爆收官', d: '泰国 TAPA、巴西 Automec、沙特利雅得、土耳其伊斯坦布尔四大顶级展会战报', u: 'news-detail-37.html', k: ['四大洲','泰国','巴西','沙特','土耳其','巡展'] },
        { c: '新闻动态', t: '安徽和和新材料有限公司社会责任报告', d: '践行绿色制造与企业公民责任，推动可持续发展', u: 'news-detail-34.html', k: ['社会责任','esg','公益','环保'] },
        { c: '新闻动态', t: '车衣进入「TPU全彩」新时代', d: '自研 AIOC 分子级复合工艺，实现高保护与原厂漆质感色彩合一', u: 'news-detail-32.html', k: ['tpu全彩','aioc','改色新时代'] },
        { c: '商务合作', t: '联系我们 · 招商加盟 / OEM集采 / 质保服务', d: '全国热线 400-681-0520 · 工厂座机 0563-6725566 · 600+服务网点 · 4小时快速响应', u: 'contact.html', k: ['联系','电话','地址','加盟','代理','招商','oem','报价','质保','售后','400-681-0520','0563-6725566'] }
    ];

    const modalBackdrop = document.createElement('div');
    modalBackdrop.className = 'search-modal-backdrop';
    modalBackdrop.setAttribute('role', 'dialog');
    modalBackdrop.setAttribute('aria-label', '全站搜索');
    modalBackdrop.innerHTML =
        '<div class="search-modal">' +
            '<div class="search-modal-head">' +
                '<svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>' +
                '<input type="text" id="globalSearchInput" placeholder="搜索产品型号、技术参数、认证资质、品牌或新闻..." autocomplete="off">' +
                '<button type="button" class="search-modal-close" id="globalSearchClose">ESC</button>' +
            '</div>' +
            '<div class="search-quick-tags">' +
                '<span class="hint">热门检索：</span>' +
                '<button type="button" class="search-quick-tag" data-kw="隐形车衣">隐形车衣</button>' +
                '<button type="button" class="search-quick-tag" data-kw="182色">182色TPU改色</button>' +
                '<button type="button" class="search-quick-tag" data-kw="磁控双银">磁控双银窗膜</button>' +
                '<button type="button" class="search-quick-tag" data-kw="16949">IATF 16949</button>' +
                '<button type="button" class="search-quick-tag" data-kw="电子质保">一物一码质保</button>' +
                '<button type="button" class="search-quick-tag" data-kw="H&H">H&amp;H出海</button>' +
            '</div>' +
            '<div class="search-modal-results" id="globalSearchResults"></div>' +
        '</div>';
    document.body.appendChild(modalBackdrop);

    const modalInput = document.getElementById('globalSearchInput');
    const modalResults = document.getElementById('globalSearchResults');
    const modalClose = document.getElementById('globalSearchClose');

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function renderSearchResults(kw) {
        const q = (kw || '').toLowerCase().trim();
        const hits = !q ? SITE_INDEX.slice(0, 6) : SITE_INDEX.filter(function (it) {
            return it.t.toLowerCase().includes(q) ||
                   it.d.toLowerCase().includes(q) ||
                   it.c.toLowerCase().includes(q) ||
                   it.k.some(function (k) { return k.toLowerCase().includes(q); });
        });

        if (!hits.length) {
            modalResults.innerHTML =
                '<div style="padding:28px 22px;color:rgba(255,255,255,.55);font-size:.88rem;">' +
                '未找到与「' + escapeHtml(kw) + '」直接匹配的内容，建议尝试「TPU」「双银」「870328」「加盟」或直接致电 <a href="tel:400-681-0520" style="color:#e60012;">400-681-0520</a>。' +
                '</div>';
            return;
        }

        modalResults.innerHTML = hits.map(function (h) {
            return '<a href="' + h.u + '" class="search-hit">' +
                '<div class="search-hit-top">' +
                    '<span class="search-hit-title">' + h.t + '</span>' +
                    '<span class="search-hit-cat">' + h.c + '</span>' +
                '</div>' +
                '<div class="search-hit-desc">' + h.d + '</div>' +
            '</a>';
        }).join('') +
        '<div style="padding:10px 22px;color:rgba(255,255,255,.35);font-size:.73rem;display:flex;justify-content:space-between;">' +
            '<span>' + (q ? ('共匹配 ' + hits.length + ' 条结果') : '推荐快速入口') + '</span>' +
            '<span>安徽和和新材 · 股票代码 870328</span>' +
        '</div>';
    }

    function openSearchModal(initialKw) {
        modalBackdrop.classList.add('open');
        if (typeof initialKw === 'string') {
            modalInput.value = initialKw;
        }
        renderSearchResults(modalInput.value);
        setTimeout(function () { modalInput.focus(); }, 40);
    }

    function closeSearchModal() {
        modalBackdrop.classList.remove('open');
    }

    document.querySelectorAll('.header-search-btn').forEach(function (btn) {
        btn.addEventListener('click', function () { openSearchModal(''); });
    });

    const footerSearchBtn = document.querySelector('.search-box button');
    const footerSearchInput = document.querySelector('.search-box input');
    if (footerSearchBtn && footerSearchInput) {
        footerSearchBtn.addEventListener('click', function () {
            openSearchModal(footerSearchInput.value);
        });
        footerSearchInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                openSearchModal(footerSearchInput.value);
            }
        });
    }

    modalInput.addEventListener('input', function () {
        renderSearchResults(modalInput.value);
    });

    modalClose.addEventListener('click', closeSearchModal);
    modalBackdrop.addEventListener('click', function (e) {
        if (e.target === modalBackdrop) closeSearchModal();
    });

    modalBackdrop.querySelectorAll('.search-quick-tag').forEach(function (tag) {
        tag.addEventListener('click', function () {
            const kw = tag.getAttribute('data-kw') || '';
            modalInput.value = kw;
            renderSearchResults(kw);
            modalInput.focus();
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) {
            closeSearchModal();
        }
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            openSearchModal('');
        }
    });

    /* ---------- 联系表单提交（CloudBase 云函数 + 合作意向联动） ---------- */
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const API_URL = contactForm.getAttribute('data-api') || '/api/contact';
        let selectedInquiry = '经销商/门店加盟';

        const pills = contactForm.querySelectorAll('.inquiry-pill');
        if (pills.length) {
            pills.forEach(function (pill) {
                if (pill.classList.contains('active')) {
                    selectedInquiry = pill.getAttribute('data-type') || pill.textContent.trim();
                }
                pill.addEventListener('click', function () {
                    pills.forEach(function (p) { p.classList.remove('active'); });
                    pill.classList.add('active');
                    selectedInquiry = pill.getAttribute('data-type') || pill.textContent.trim();
                });
            });
        }

        // 支持从产品页/品牌页携带 ?product=xxx 或 ?subject=xxx 预填咨询内容
        const qParams = new URLSearchParams(window.location.search);
        const preProduct = qParams.get('product') || qParams.get('subject');
        const msgBox = contactForm.querySelector('textarea[name="message"]');
        if (preProduct && msgBox && !msgBox.value) {
            msgBox.value = '您好，我想咨询关于「' + preProduct + '」的产品手册、合作政策及报价信息。';
        }

        /* 算式验证码 */
        const captchaBox = document.getElementById('captchaBox');
        const captchaRefresh = document.getElementById('captchaRefresh');
        let captchaAnswer = 0;
        function newCaptcha() {
            const a = Math.floor(Math.random() * 8) + 2;
            const b = Math.floor(Math.random() * 8) + 2;
            captchaAnswer = a + b;
            if (captchaBox) captchaBox.textContent = a + ' + ' + b + ' = ?';
            const inp = contactForm.querySelector('input[name="captcha"]');
            if (inp) inp.value = '';
        }
        newCaptcha();
        if (captchaRefresh) captchaRefresh.addEventListener('click', newCaptcha);

        let resultTip = contactForm.querySelector('.submit-result');
        if (!resultTip) {
            resultTip = document.createElement('p');
            resultTip.className = 'submit-result';
            resultTip.style.cssText = 'margin-top:16px;font-size:.9rem;min-height:1.4em;font-weight:500;';
            contactForm.appendChild(resultTip);
        }
        function showTip(msg, ok) {
            resultTip.textContent = msg;
            resultTip.style.color = ok ? '#15803d' : '#d92d20';
        }

        contactForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const btn = contactForm.querySelector('button[type="submit"]');
            const original = btn.textContent;
            btn.disabled = true;
            btn.textContent = '正在提交...';

            const data = Object.fromEntries(new FormData(contactForm).entries());
            if (!data.name || !data.phone || !data.message) {
                showTip('请完整填写姓名、联系电话和咨询内容', false);
                btn.disabled = false; btn.textContent = original;
                return;
            }
            if (parseInt(data.captcha, 10) !== captchaAnswer) {
                showTip('算式验证码结果不正确，请重新计算', false);
                newCaptcha();
                btn.disabled = false; btn.textContent = original;
                return;
            }

            if (pills.length && selectedInquiry && !data.message.startsWith('【')) {
                data.message = '【合作意向：' + selectedInquiry + '】' + data.message;
            }

            try {
                const r = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const j = await r.json().catch(function () { return { ok: false, msg: '服务响应异常，请直接拨打 400-681-0520' }; });
                if (j.ok) {
                    contactForm.reset();
                    newCaptcha();
                    showTip('提交成功！我们的专属客户经理将在工作时间快速与您联系。', true);
                } else {
                    showTip(j.msg || '提交未成功，您也可直接拨打 400-681-0520 联系我们', false);
                }
            } catch (err) {
                showTip('当前网络环境未能连接留言服务，欢迎直接致电 400-681-0520 或发邮件至 anhui@heheppf.com', false);
            } finally {
                btn.disabled = false; btn.textContent = original;
            }
        });
    }
});
