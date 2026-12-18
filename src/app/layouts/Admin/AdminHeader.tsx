import './AdminHeader.scss';

import { MenuOutlined } from '@ant-design/icons';
import { Button, Menu, MenuProps, Popover } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAuth } from '../../../core/auth/useAuth';
import { AllRouteType, ROLE } from '../../../core/routing/routes';

interface MenuEntry {
    label: string;
    url?: string;
    items?: MenuEntry[];
}

const MENU_ENTRIES: MenuEntry[] = [
    {
        label: 'Dashboard',
        url: ROLE.admin + '/' + AllRouteType.dashboard
    },
    {
        label: 'Sản phẩm',
        items: [
            {
                label: 'Apple Watch',
                url: ROLE.admin + '/' + AllRouteType.watch
            },
            {
                label: 'iPad',
                url: ROLE.admin + '/' + AllRouteType.ipad
            },
            {
                label: 'Macbook',
                url: ROLE.admin + '/' + AllRouteType.macbook
            },
            {
                label: 'Airpods',
                url: ROLE.admin + '/' + AllRouteType.airpods
            },
            {
                label: 'Phụ kiện',
                url: ROLE.admin + '/' + AllRouteType.accessories
            }
        ]
    },
    {
        label: 'Banner',
        url: ROLE.admin + '/' + AllRouteType.banner
    },
    {
        label: 'Phân loại',
        items: [
            {
                label: 'Loại',
                url: ROLE.admin + '/category'
            },
        ]
    },
    {
        label: 'Tin tức',
        url: ROLE.admin + '/' + AllRouteType.news
    },
    {
        label: 'Đơn hàng',
        items: [
            {
                label: 'Website',
                url: ROLE.admin + '/order'
            },
            {
                label: 'Online',
                url: ROLE.admin + '/' + AllRouteType.saleRecord
            }
        ]
    },
    {
        label: 'Tư vấn',
        url: ROLE.admin + '/' + AllRouteType.advise
    },
    {
        label: 'Voucher',
        url: ROLE.admin + '/' + AllRouteType.voucher
    },
    {
        label: 'Bình luận',
        url: ROLE.admin + '/' + AllRouteType.comment
    },
    {
        label: 'Import',
        items: [
            {
                label: 'Lịch sử',
                url: ROLE.admin + '/' + AllRouteType.importHistory
            },
            {
                label: 'Import',
                url: ROLE.admin + '/' + AllRouteType.import
            }
        ]
    }
];

// Mục có đường dẫn là một Link thật, nên vẫn mở được ở tab mới bằng Ctrl + bấm.
const toMenuItems = (entries: MenuEntry[]): NonNullable<MenuProps['items']> =>
    entries.map((entry) => entry.items
        ? { key: entry.label, label: entry.label, children: toMenuItems(entry.items) }
        : { key: entry.url as string, label: <Link to={entry.url as string}>{entry.label}</Link> });

const MENU_ITEMS = toMenuItems(MENU_ENTRIES);

function AdminHeader() {
    const navigate = useNavigate();
    const [username, setUsername] = useState<string>('');
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const storedUsername = localStorage.getItem('username');
        if (storedUsername) {
            setUsername(storedUsername);
        }
    }, []);

    const handleLogout = () => {
        clearAuth();
        navigate('/login');
    }

    const handleMenuClick: MenuProps['onClick'] = ({ key, domEvent }) => {
        // Bấm chuột đã được Link xử lý; chọn bằng bàn phím thì tự chuyển trang.
        if (domEvent.type === 'keydown') navigate(key);
        setMobileOpen(false);
        window.scrollTo(0, 0);
    };

    return (
        <>
            <div className='header-admin'>
                <div className='menu-admin'>
                    <Menu
                        className='menu-admin-wide'
                        mode='horizontal'
                        items={MENU_ITEMS}
                        selectedKeys={[]}
                        triggerSubMenuAction='click'
                        disabledOverflow
                        onClick={handleMenuClick}
                    />
                    {/* Màn hình hẹp: nút ☰ mở danh sách dọc. */}
                    <div className='menu-admin-narrow'>
                        <Popover
                            trigger='click'
                            placement='bottomLeft'
                            arrow={false}
                            open={mobileOpen}
                            onOpenChange={setMobileOpen}
                            classNames={{ root: 'menu-admin-popup' }}
                            content={
                                <Menu mode='inline' items={MENU_ITEMS} selectedKeys={[]} onClick={handleMenuClick} />
                            }
                        >
                            <Button type='text' icon={<MenuOutlined />} aria-label='Menu' />
                        </Popover>
                    </div>
                </div>
                <div className='login-admin'>
                    {username && (
                        <span className='username-display'>Xin chào, {username}</span>
                    )}
                    {/* block: chia bề ngang với lời chào như trước. */}
                    <Button type='primary' block onClick={handleLogout}>Đăng xuất</Button>
                </div>
            </div>
        </>
    )
}

export default AdminHeader
