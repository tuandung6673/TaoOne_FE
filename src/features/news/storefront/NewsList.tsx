import he from 'he';
import { Pagination } from 'antd';
import queryString from 'query-string';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NewsDetail } from '../types';
import { newsApi } from '../api';
import { clampOffset, offsetToPage } from '../../../shared/utils/pagination';
import './NewsList.scss';

const stripHtmlAndDecode = (html: string) => {
    // Bỏ thẻ HTML
    const stripped = html.replace(/<\/?[^>]+(>|$)/g, '');
    // Decode HTML entities
    return he.decode(stripped);
};

const PAGE_SIZE = 10;

const NewsList = () => {
    const navigate = useNavigate();
    const [newsList, setNewsList] = useState<NewsDetail[]>([]);
    const [first, setFirst] = useState(0);
    const [recordsTotal, setRecordsTotal] = useState(0);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const queryParams = queryString.stringify({
                    filter: '',
                    status: 1,
                    offSet: first,
                    pageSize: PAGE_SIZE,
                });
                const response = await newsApi.getNewsList(queryParams);
                setRecordsTotal(response.data.recordsTotal);
                setFirst(clampOffset(first, PAGE_SIZE, response.data.recordsTotal));
                setNewsList(response.data.data);
            } catch (error) {
                console.log(error);
            }
        };

        fetchNews();
    }, [first]);

    const onPageChange = useCallback((page: number) => {
        setFirst((page - 1) * PAGE_SIZE);

        // Scroll to top of page when page changes
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }, []);

    const handleNewsClick = useCallback((slug: string) => {
        navigate(`/news/${slug}`);
    }, [navigate]);

    return (
        <div className="main news-list-container">
            {newsList.length > 0 && (
                <div className="featured-news" onClick={() => handleNewsClick(newsList[0].slug)}>
                    <h2 className="featured-title">{newsList[0].title}</h2>
                    {(newsList[0].coverImageUrl || newsList[0].thumbnailUrl) && (
                        <img
                            src={newsList[0].coverImageUrl || newsList[0].thumbnailUrl}
                            alt={newsList[0].title}
                            className="featured-image"
                        />
                    )}
                    <p className="featured-summary">{stripHtmlAndDecode(newsList[0].excerpt)}</p>
                </div>
            )}
            <div className="news-list">
                {newsList.slice(1).map((news) => (
                    <div className="news-item" key={news.id} onClick={() => handleNewsClick(news.slug)}>
                        <h3 className="news-title">{news.title}</h3>
                        {(news.coverImageUrl || news.thumbnailUrl) && (
                            <img
                                src={news.coverImageUrl || news.thumbnailUrl}
                                alt={news.title}
                                className="news-image"
                            />
                        )}
                        <p className="news-summary">{stripHtmlAndDecode(news.excerpt)}</p>
                    </div>
                ))}
            </div>
            <div className='paginator-container'>
                <Pagination
                    align="center"
                    current={offsetToPage(first, PAGE_SIZE)}
                    pageSize={PAGE_SIZE}
                    total={recordsTotal}
                    showSizeChanger={false}
                    showLessItems
                    onChange={onPageChange}
                />
            </div>
        </div>
    )
}

export default NewsList;
